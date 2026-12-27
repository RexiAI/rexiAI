// tests/e2e/quiz-and-cookies.e2e.ts — bilingual quiz + cookie consent E2E CDP script.
//
// Self-contained plain-node script, ZERO npm imports:
//   npm run build && npm run preview   # then, in another shell:
//   REXI_E2E_SITE_URL=http://localhost:4173 node tests/e2e/quiz-and-cookies.e2e.ts
/* global process, WebSocket */
/* eslint-disable no-console */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const TAG = 'quiz-and-cookies'
const SITE_URL = process.env.REXI_E2E_SITE_URL
const TIMEOUT_MS = Number(process.env.REXI_E2E_TIMEOUT_MS || '45000')

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function log(...rest: unknown[]) {
  console.log(new Date().toISOString(), `[e2e:${TAG}]`, ...rest)
}

function assert(condition: unknown, message: string) {
  if (!condition) {
    console.error(`[e2e:${TAG}] ASSERT FAILED: ${message}`)
    process.exitCode = 1
    throw new Error(message)
  }
  log(`ok: ${message}`)
}

async function waitFor(page: PageClient, expression: string, label: string) {
  const deadline = Date.now() + TIMEOUT_MS
  while (Date.now() < deadline) {
    if (await page.evaluate(expression)) return
    await sleep(150)
  }
  throw new Error(`timed out after ${TIMEOUT_MS}ms waiting for ${label}`)
}

class CdpConnection {
  ws: WebSocket
  nextId = 1
  pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>()

  constructor(ws: WebSocket) {
    this.ws = ws
    ws.onmessage = (event) => this.dispatch(JSON.parse(String(event.data)))
  }

  static connect(url: string): Promise<CdpConnection> {
    const ws = new WebSocket(url)
    return new Promise((resolve, reject) => {
      ws.onopen = () => resolve(new CdpConnection(ws))
      ws.onerror = () => reject(new Error('cdp websocket error'))
    })
  }

  dispatch(message: { id?: number; error?: { message: string }; result?: unknown }) {
    if (message.id === undefined) return
    const pending = this.pending.get(message.id)
    if (!pending) return
    this.pending.delete(message.id)
    if (message.error) pending.reject(new Error(`cdp ${message.error.message}`))
    else pending.resolve(message.result)
  }

  send(method: string, params: Record<string, unknown> = {}, sessionId?: string) {
    const id = this.nextId++
    const payload = sessionId ? { id, method, params, sessionId } : { id, method, params }
    this.ws.send(JSON.stringify(payload))
    return new Promise<Record<string, unknown>>((resolve, reject) =>
      this.pending.set(id, {
        resolve: (v) => resolve(v as Record<string, unknown>),
        reject,
      })
    )
  }

  close() {
    try {
      this.ws.close()
    } catch {
      /* already closed */
    }
  }
}

interface PageClient {
  evaluate: <T = unknown>(expression: string) => Promise<T>
  navigate: (url: string) => Promise<void>
  setViewport: (width: number) => Promise<void>
  waitFor: (expression: string, label: string) => Promise<void>
  close: () => Promise<void>
}

function chromeExecutable(): string {
  const candidates = [
    process.env.REXI_E2E_CHROME,
    process.env.CHROME_EXEC,
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean) as string[]
  const found = candidates.find((c) => existsSync(c))
  if (!found) throw new Error('no chromium binary found: set REXI_E2E_CHROME')
  return found
}

async function readDevToolsPort(profileDir: string): Promise<string> {
  const file = path.join(profileDir, 'DevToolsActivePort')
  const deadline = Date.now() + 30000
  while (Date.now() < deadline) {
    if (existsSync(file)) {
      const [port] = readFileSync(file, 'utf8').split('\n')
      if (/^\d+$/.test((port ?? '').trim())) return port.trim()
    }
    await sleep(150)
  }
  throw new Error('chrome never wrote DevToolsActivePort')
}

async function evalInSession<T>(cdp: CdpConnection, sessionId: string, expression: string) {
  const res = (await cdp.send(
    'Runtime.evaluate',
    { expression, awaitPromise: true, returnByValue: true },
    sessionId
  )) as { exceptionDetails?: { text: string }; result: { value: T } }
  if (res.exceptionDetails) throw new Error(`page evaluate threw: ${res.exceptionDetails.text}`)
  return res.result.value
}

async function openPage(url: string): Promise<PageClient> {
  const profileDir = mkdtempSync(path.join(tmpdir(), 'rexi-e2e-quiz-'))
  const proc = spawn(
    chromeExecutable(),
    [
      '--headless=new',
      `--user-data-dir=${profileDir}`,
      '--remote-debugging-port=0',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--no-first-run',
      '--window-size=1280,900',
      'about:blank',
    ],
    { stdio: ['ignore', 'ignore', 'ignore'] }
  )
  const port = await readDevToolsPort(profileDir)
  const version = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()) as {
    webSocketDebuggerUrl: string
  }
  const cdp = await CdpConnection.connect(version.webSocketDebuggerUrl)
  const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true })
  const sid = String(sessionId)
  await cdp.send('Page.enable', {}, sid)
  await cdp.send('Runtime.enable', {}, sid)
  await cdp.send('Page.navigate', { url }, sid)

  const page: PageClient = {
    evaluate: (expr) => evalInSession(cdp, sid, expr),
    navigate: async (nextUrl) => {
      await cdp.send('Page.navigate', { url: nextUrl }, sid)
      await sleep(250)
    },
    setViewport: async (width) => {
      await cdp.send(
        'Emulation.setDeviceMetricsOverride',
        { width, height: 900, deviceScaleFactor: 1, mobile: false },
        sid
      )
      await sleep(250)
    },
    waitFor: (expr, label) => waitFor(page, expr, label),
    close: async () => {
      cdp.close()
      proc.kill('SIGTERM')
      await sleep(400)
      if (proc.exitCode === null) proc.kill('SIGKILL')
      rmSync(profileDir, { recursive: true, force: true })
    },
  }
  return page
}

async function checkNoOverflow(page: PageClient, label: string) {
  for (const width of [1280, 390]) {
    await page.setViewport(width)
    const fit = await page.evaluate<{ scrollWidth: number; innerWidth: number }>(
      `({ scrollWidth: document.documentElement.scrollWidth, innerWidth: window.innerWidth })`
    )
    assert(
      fit.scrollWidth <= fit.innerWidth,
      `AC-032-28: no horizontal overflow on ${label} at ${width}px (${fit.scrollWidth}/${fit.innerWidth})`
    )
  }
  await page.setViewport(1280)
}

async function verifyCookieBanner(page: PageClient) {
  await page.waitFor(`!!document.querySelector('.cookie-banner')`, 'cookie banner')
  const info = await page.evaluate<{
    rejectHeight: number
    acceptHeight: number
    href: string
    fbScript: boolean
  }>(`(() => {
    const r = document.querySelector('.cookie-banner__btn--reject')?.getBoundingClientRect()
    const a = document.querySelector('.cookie-banner__btn--accept')?.getBoundingClientRect()
    return {
      rejectHeight: r ? r.height : 0,
      acceptHeight: a ? a.height : 0,
      href: document.querySelector('.cookie-banner__link')?.getAttribute('href') || '',
      fbScript: !!document.querySelector('script[src*="connect.facebook.net"]'),
    }
  })()`)
  assert(info.href === '/privacy', `AC-032-25: banner link is /privacy (got ${info.href})`)
  assert(info.rejectHeight >= 44 && info.acceptHeight >= 44, 'AC-032-25: buttons >= 44px')
  assert(
    Math.abs(info.rejectHeight - info.acceptHeight) <= 1,
    `AC-032-25: equal button heights (${info.rejectHeight} vs ${info.acceptHeight})`
  )
  assert(!info.fbScript, 'AC-032-25: Meta Pixel absent before consent')
  await checkNoOverflow(page, '/ with banner')

  await page.evaluate(`document.querySelector('.cookie-banner__btn--reject')?.click()`)
  await page.waitFor(`!document.querySelector('.cookie-banner')`, 'banner dismissed on reject')
  const rejected = await page.evaluate<string>(`localStorage.getItem('rexi_cookie_consent') || ''`)
  assert(rejected === 'rejected', 'AC-032-25: consent persisted as rejected')
  assert(
    !(await page.evaluate<boolean>(
      `!!document.querySelector('script[src*="connect.facebook.net"]')`
    )),
    'AC-032-25: Meta Pixel absent after rejection'
  )

  await page.evaluate(`(() => {
    const btn = Array.from(document.querySelectorAll('footer button')).find(b => b.textContent?.includes('Preferencias de cookies'))
    btn?.click()
  })()`)
  await page.waitFor(`!!document.querySelector('.cookie-banner')`, 'banner reopened after reject')

  await page.evaluate(`document.querySelector('.cookie-banner__btn--accept')?.click()`)
  await page.waitFor(`!document.querySelector('.cookie-banner')`, 'banner dismissed')
  const stored = await page.evaluate<string>(`localStorage.getItem('rexi_cookie_consent') || ''`)
  assert(stored === 'accepted', 'AC-032-25: consent persisted as accepted')

  await page.evaluate(`(() => {
    const btn = Array.from(document.querySelectorAll('footer button')).find(b => b.textContent?.includes('Preferencias de cookies'))
    btn?.click()
  })()`)
  await page.waitFor(`!!document.querySelector('.cookie-banner')`, 'banner reopened')
  log('ok: AC-032-25 footer reopens cookie banner')
}

async function completeQuizToResult(page: PageClient, siteUrl: string) {
  await page.navigate(`${siteUrl}/quiz`)
  await page.waitFor(`!!document.querySelector('.quiz-eyebrow-pill')`, 'quiz eyebrow')
  await checkNoOverflow(page, '/quiz')

  const subtitle = await page.evaluate<string>(
    `document.querySelector('.quiz-header__subtitle')?.textContent || ''`
  )
  assert(subtitle.includes('5 preguntas · 1 minuto'), 'AC-032-26: quiz subtitle present')
  assert(
    await page.evaluate<boolean>(
      `(document.querySelector('.quiz-progress__pct')?.textContent || '').trim() === '17%'`
    ),
    'AC-032-26: initial progress is 17%'
  )

  await page.evaluate(`document.querySelector('.quiz-option')?.click()`)
  await page.waitFor(`document.body.textContent.includes('Pregunta 2 de 5')`, 'question 2')
  await page.evaluate(`document.querySelector('button[aria-label="English"]')?.click()`)
  await page.waitFor(
    `document.body.textContent.includes('YOUR DIAGNOSTIC · Question 2 of 5')`,
    'question 2 EN'
  )
  await page.evaluate(`document.querySelector('button[aria-label="Español"]')?.click()`)
  await page.waitFor(`document.body.textContent.includes('Pregunta 2 de 5')`, 'question 2 ES')

  for (const label of [
    'Pegan datos en IA pública',
    'Exigencia normativa',
    'Más de 10 horas',
    'Entre 50 y 150',
  ]) {
    const clicked = await page.evaluate<boolean>(`(() => {
      const btn = Array.from(document.querySelectorAll('.quiz-option')).find(b => b.textContent?.includes(${JSON.stringify(label)}))
      if (!btn) return false
      btn.click()
      return true
    })()`)
    assert(clicked, `AC-032-26: option matched and clicked (${label})`)
    await sleep(120)
  }

  await page.waitFor(`!!document.querySelector('#quiz-nombre')`, 'contact form')
  await page.evaluate(`(() => {
    const set = (sel, val) => {
      const el = document.querySelector(sel)
      const proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : HTMLInputElement.prototype
      Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, val)
      el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }))
    }
    set('#quiz-nombre', 'Ana')
    set('#quiz-email', 'ana@acme.es')
    set('#quiz-telefono', '600123456')
    set('#quiz-rol', 'yo')
    document.querySelector('button[type="submit"]')?.click()
  })()`)
  await page.waitFor(`window.location.pathname === '/result'`, 'canonical /result navigation')
  log('ok: AC-032-26 navigated to /result')
}

async function verifyResultPage(page: PageClient, siteUrl: string) {
  await page.waitFor(`document.body.textContent.includes('28.800 €')`, '28.800 € metric')
  await checkNoOverflow(page, '/result')
  const esText = await page.evaluate<string>(`document.body.textContent || ''`)
  for (const token of ['28.800 €', '576', '72', 'Entorno corporativo', 'Carga manual y escala']) {
    assert(esText.includes(token), `AC-032-27: ES result shows ${token}`)
  }
  assert(
    await page.evaluate<boolean>(`!!document.querySelector('.resultado-embed--calendar iframe')`),
    'AC-032-27: Cal.com iframe present'
  )
  const esFooterHrefs = await page.evaluate<string[]>(
    `Array.from(document.querySelectorAll('footer a.footer__link')).map(a => a.getAttribute('href') || '')`
  )
  assert(
    esFooterHrefs.includes('/privacy') && esFooterHrefs.includes('/legal'),
    `AC-032-27: ES QuizFooter uses canonical /privacy & /legal (${JSON.stringify(esFooterHrefs)})`
  )

  await page.evaluate(`document.querySelector('button[aria-label="English"]')?.click()`)
  await page.waitFor(`document.body.textContent.includes('Critical risk · 100/100')`, 'EN result')
  const enText = await page.evaluate<string>(`document.body.textContent || ''`)
  assert(enText.includes('Corporate environment'), 'AC-032-27: EN categories rendered')
  assert(enText.includes('Cookie preferences'), 'AC-032-27: EN QuizFooter rendered')
  const enFooterHrefs = await page.evaluate<string[]>(
    `Array.from(document.querySelectorAll('footer a.footer__link')).map(a => a.getAttribute('href') || '')`
  )
  assert(
    enFooterHrefs.includes('/privacy') && enFooterHrefs.includes('/legal'),
    `AC-032-27: EN QuizFooter uses canonical /privacy & /legal (${JSON.stringify(enFooterHrefs)})`
  )

  await page.evaluate(`document.querySelector('button[aria-label="Español"]')?.click()`)
  await page.waitFor(`document.body.textContent.includes('Entorno corporativo')`, 'ES restored')

  await page.navigate(`${siteUrl}/resultado`)
  await page.waitFor(`document.body.textContent.includes('28.800 €')`, 'legacy /resultado alias')
  log('ok: AC-032-27 legacy /resultado alias renders')
}

async function main() {
  if (!SITE_URL) {
    console.error(`[e2e:${TAG}] REXI_E2E_SITE_URL is required`)
    process.exitCode = 1
    return
  }
  const page = await openPage(SITE_URL)
  try {
    await verifyCookieBanner(page)
    await completeQuizToResult(page, SITE_URL)
    await verifyResultPage(page, SITE_URL)
    log('AC-032-25…28 PASSED')
  } finally {
    await page.close()
  }
}

main().catch((error: Error) => {
  console.error(`[e2e:${TAG}] journey failed: ${error.message}`)
  process.exitCode = 1
})
