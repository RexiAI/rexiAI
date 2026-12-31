// tests/e2e/geo-routing-and-legal.e2e.ts — E2E verification for legal routes,
// geo-routed Cal.com URLs, and country-aware copy localization (spec 039).
//
// Self-contained plain-node script, ZERO npm imports:
//   REXI_E2E_SITE_URL=http://localhost:4173 node tests/e2e/geo-routing-and-legal.e2e.ts
/* global process, WebSocket, Buffer, fetch, console, setTimeout */
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const TAG = 'geo-routing-legal'
const SITE_URL = process.env.REXI_E2E_SITE_URL
const TIMEOUT_MS = Number(process.env.REXI_E2E_TIMEOUT_MS || '45000')

const CALENDAR_MAP = {
  ES: 'https://cal.com/owner-es/30min',
  MX: 'https://cal.com/partner-mx/30min',
  US: 'https://cal.com/partner-us/30min',
}
const DEFAULT_FALLBACK_URL = 'https://cal.com/default-fallback/30min'

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function log(...rest: unknown[]): void {
  console.log(new Date().toISOString(), `[e2e:${TAG}]`, ...rest)
}

function assert(condition: unknown, message: string): void {
  if (!condition) {
    console.error(`[e2e:${TAG}] ASSERT FAILED: ${message}`)
    process.exitCode = 1
    throw new Error(message)
  }
  log(`ok: ${message}`)
}

interface CdpMessage {
  id?: number
  method?: string
  params?: Record<string, unknown>
  result?: Record<string, unknown>
  error?: { message: string }
}

class CdpConnection {
  private ws: WebSocket
  private nextId = 1
  private pending = new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void }>()
  private onEvent: (msg: CdpMessage) => void

  constructor(ws: WebSocket, onEvent: (msg: CdpMessage) => void) {
    this.ws = ws
    this.onEvent = onEvent
    ws.onmessage = (event) => this.dispatch(JSON.parse(String(event.data)) as CdpMessage)
  }

  static connect(url: string, onEvent: (msg: CdpMessage) => void): Promise<CdpConnection> {
    const ws = new WebSocket(url)
    return new Promise((resolve, reject) => {
      ws.onopen = () => resolve(new CdpConnection(ws, onEvent))
      ws.onerror = () => reject(new Error('cdp websocket error'))
    })
  }

  private dispatch(message: CdpMessage): void {
    if (message.id === undefined) {
      this.onEvent(message)
      return
    }
    const pending = this.pending.get(message.id)
    if (!pending) return
    this.pending.delete(message.id)
    if (message.error) pending.reject(new Error(`cdp ${message.error.message}`))
    else pending.resolve(message.result)
  }

  send(method: string, params: Record<string, unknown> = {}, sessionId?: string): Promise<unknown> {
    const id = this.nextId++
    const payload = sessionId ? { id, method, params, sessionId } : { id, method, params }
    this.ws.send(JSON.stringify(payload))
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }))
  }

  close(): void {
    try {
      this.ws.close()
    } catch {
      /* already closed */
    }
  }
}

function chromeExecutable(): string {
  const candidates = [
    process.env.REXI_E2E_CHROME,
    process.env.CHROME_EXEC,
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter((c): c is string => Boolean(c))
  const found = candidates.find((candidate) => existsSync(candidate))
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

interface E2ePage {
  navigate: (url: string) => Promise<void>
  evaluate: <T = unknown>(expression: string) => Promise<T>
  waitFor: (expression: string, label: string, timeoutMs?: number) => Promise<void>
  setMockCountry: (country: string) => void
  close: () => Promise<void>
}

async function openBrowserPage(): Promise<E2ePage> {
  const profileDir = mkdtempSync(path.join(tmpdir(), 'rexi-e2e-geo-'))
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
    { stdio: ['ignore', 'ignore', 'pipe'] }
  )
  const port = await readDevToolsPort(profileDir)
  const version = (await (await fetch(`http://127.0.0.1:${port}/json/version`)).json()) as {
    webSocketDebuggerUrl: string
  }

  let mockCountry = 'ES'
  let activeSessionId = ''
  const cdp = await CdpConnection.connect(version.webSocketDebuggerUrl, (msg) => {
    if (msg.method !== 'Fetch.requestPaused' || !msg.params?.requestId) return
    const body = JSON.stringify({
      billingEnabled: true,
      country: mockCountry,
      calendarUrlDefault: DEFAULT_FALLBACK_URL,
      calendarUrlsByCountry: CALENDAR_MAP,
    })
    void cdp.send(
      'Fetch.fulfillRequest',
      {
        requestId: msg.params.requestId,
        responseCode: 200,
        responseHeaders: [{ name: 'Content-Type', value: 'application/json' }],
        body: Buffer.from(body, 'utf8').toString('base64'),
      },
      activeSessionId
    )
  })

  const { targetId } = (await cdp.send('Target.createTarget', { url: 'about:blank' })) as {
    targetId: string
  }
  const { sessionId } = (await cdp.send('Target.attachToTarget', {
    targetId,
    flatten: true,
  })) as { sessionId: string }
  activeSessionId = sessionId

  await cdp.send('Page.enable', {}, sessionId)
  await cdp.send('Runtime.enable', {}, sessionId)
  await cdp.send('Fetch.enable', { patterns: [{ urlPattern: '*/api/config*' }] }, sessionId)

  const evaluate = async <T = unknown>(expression: string): Promise<T> => {
    const res = (await cdp.send(
      'Runtime.evaluate',
      { expression, awaitPromise: true, returnByValue: true },
      sessionId
    )) as { exceptionDetails?: { text: string }; result: { value: T } }
    if (res.exceptionDetails) {
      throw new Error(`page evaluate threw: ${res.exceptionDetails.text}`)
    }
    return res.result.value
  }

  const waitFor = async (expression: string, label: string, timeoutMs = TIMEOUT_MS) => {
    const deadline = Date.now() + timeoutMs
    while (Date.now() < deadline) {
      if (await evaluate<boolean>(expression)) return
      await sleep(150)
    }
    throw new Error(`timed out after ${timeoutMs}ms waiting for ${label}`)
  }

  return {
    navigate: async (url: string) => {
      await cdp.send('Page.navigate', { url }, sessionId)
    },
    evaluate,
    waitFor,
    setMockCountry: (country: string) => {
      mockCountry = country
    },
    close: async () => {
      cdp.close()
      proc.kill('SIGTERM')
      await sleep(500)
      if (proc.exitCode === null) proc.kill('SIGKILL')
      rmSync(profileDir, { recursive: true, force: true })
    },
  }
}

async function verifyLegalRoutes(page: E2ePage, baseUrl: string): Promise<void> {
  for (const route of ['/privacy', '/legal', '/aviso-legal']) {
    const url = `${baseUrl}${route}`
    const res = await fetch(url)
    assert(res.status === 200, `AC-039-29: ${route} returns HTTP 200 (got ${res.status})`)
    await page.navigate(url)
    await page.waitFor(
      `(document.querySelector('h1')?.textContent || '').trim().length > 0`,
      `${route} h1`
    )
    const heading = await page.evaluate<string>(
      `(document.querySelector('h1')?.textContent || '').trim()`
    )
    assert(
      heading.length > 0 && !/404/i.test(heading),
      `AC-039-29: ${route} renders heading "${heading}"`
    )
  }
}

async function answerFiveQuizQuestions(
  page: E2ePage,
  expectEnsNis2: boolean,
  label: string
): Promise<void> {
  await page.waitFor(`document.querySelectorAll('.quiz-option').length > 0`, `${label} q1`)
  await page.evaluate(`document.querySelectorAll('.quiz-option')[0]?.click()`)
  await sleep(350)
  await page.evaluate(`document.querySelectorAll('.quiz-option')[0]?.click()`)
  await sleep(350)

  const q3Text = await page.evaluate<string>(
    `document.querySelector('#question-options')?.textContent || ''`
  )
  if (expectEnsNis2) {
    assert(
      q3Text.includes('ENS') && q3Text.includes('NIS2'),
      `${label}: normativa_brechas shows ENS & NIS2`
    )
  } else {
    assert(
      !q3Text.includes('ENS') && !q3Text.includes('NIS2'),
      `${label}: normativa_brechas omits ENS & NIS2`
    )
  }

  for (let step = 0; step < 3; step += 1) {
    await page.evaluate(`document.querySelectorAll('.quiz-option')[0]?.click()`)
    await sleep(350)
  }
  await page.waitFor(`!document.getElementById('form-screen')?.hidden`, `${label} form screen`)
}

async function verifyCountryFlow(
  page: E2ePage,
  baseUrl: string,
  spec: {
    country: string
    expectedSelect: string
    expectSpainEyebrow: boolean
    expectEnsNis2: boolean
    expectedCalUrl: string
    checkBookingCta: boolean
    tag: string
  }
): Promise<void> {
  page.setMockCountry(spec.country)
  await page.navigate(`${baseUrl}/`)
  await page.waitFor(`!!document.querySelector('#hero .hero-eyebrow')`, `${spec.tag} hero`)
  await sleep(200)

  const eyebrow = await page.evaluate<string>(
    `document.querySelector('#hero .hero-eyebrow')?.textContent || ''`
  )
  if (spec.expectSpainEyebrow) {
    assert(eyebrow.includes('en España'), `${spec.tag}: hero eyebrow includes "en España"`)
  } else {
    assert(
      !eyebrow.includes('en España') && !eyebrow.includes('in Spain'),
      `${spec.tag}: hero eyebrow omits Spain geography (got "${eyebrow}")`
    )
  }

  if (spec.checkBookingCta) {
    const booking = await page.evaluate<{ count: number; href: string; text: string }>(`(() => {
      const links = Array.from(document.querySelectorAll('#booking .booking-cta-card__actions a'))
      return {
        count: links.length,
        href: links[0]?.getAttribute('href') || '',
        text: (document.querySelector('#booking')?.textContent || '').toLowerCase(),
      }
    })()`)
    assert(
      booking.count === 1 && booking.href === '/quiz',
      `${spec.tag}: #booking has single CTA to /quiz`
    )
    assert(
      !booking.text.includes('horas manuales'),
      `${spec.tag}: #booking omits legacy "horas manuales"`
    )
  }

  await page.navigate(`${baseUrl}/quiz`)
  await answerFiveQuizQuestions(page, spec.expectEnsNis2, spec.tag)

  const selectedCountry = await page.evaluate<string>(
    `(document.getElementById('quiz-country') || {}).value || ''`
  )
  assert(
    selectedCountry === spec.expectedSelect,
    `${spec.tag}: #quiz-country pre-selected to "${spec.expectedSelect}" (got "${selectedCountry}")`
  )

  await page.evaluate(`(() => {
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val }
    set('quiz-nombre', 'Ana Test')
    set('quiz-email', 'ana@acme.example')
    set('quiz-telefono', '600123456')
    document.getElementById('quiz-form')?.dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }))
  })()`)

  await page.waitFor(
    `window.location.pathname.includes('/resultado')`,
    `${spec.tag} /resultado`,
    15000
  )
  await page.waitFor(
    `(() => {
      const link = document.getElementById('plan-b-link')?.getAttribute('href') || ''
      const q = (window.Cal && window.Cal.q) || []
      const hasInline = q.some((args) => args && args[0] === 'inline')
      return link.includes('cal.com') || hasInline
    })()`,
    `${spec.tag} cal link`,
    20000
  )

  const resolved = await page.evaluate<{ href: string; calLink: string }>(`(() => {
    const href = document.getElementById('plan-b-link')?.getAttribute('href') || ''
    const q = (window.Cal && window.Cal.q) || []
    const inline = q.find((args) => args && args[0] === 'inline')
    return { href, calLink: inline?.[1]?.calLink || '' }
  })()`)
  const expectedPath = new URL(spec.expectedCalUrl).pathname.replace(/^\/+/, '')
  const matches = resolved.href.startsWith(spec.expectedCalUrl) || resolved.calLink === expectedPath
  assert(
    matches,
    `${spec.tag}: /resultado resolves ${spec.expectedCalUrl} (got ${JSON.stringify(resolved)})`
  )
}

async function main(): Promise<void> {
  if (!SITE_URL) {
    console.error(`[e2e:${TAG}] REXI_E2E_SITE_URL is required`)
    process.exitCode = 1
    return
  }
  const baseUrl = SITE_URL.replace(/\/+$/, '')
  log(`target: ${baseUrl}`)
  const page = await openBrowserPage()
  try {
    await verifyLegalRoutes(page, baseUrl)
    await verifyCountryFlow(page, baseUrl, {
      country: 'ES',
      expectedSelect: 'ES',
      expectSpainEyebrow: true,
      expectEnsNis2: true,
      expectedCalUrl: CALENDAR_MAP.ES,
      checkBookingCta: true,
      tag: 'AC-039-30',
    })
    await verifyCountryFlow(page, baseUrl, {
      country: 'MX',
      expectedSelect: 'MX',
      expectSpainEyebrow: false,
      expectEnsNis2: false,
      expectedCalUrl: CALENDAR_MAP.MX,
      checkBookingCta: false,
      tag: 'AC-039-31 (MX)',
    })
    await verifyCountryFlow(page, baseUrl, {
      country: 'US',
      expectedSelect: 'US',
      expectSpainEyebrow: false,
      expectEnsNis2: false,
      expectedCalUrl: CALENDAR_MAP.US,
      checkBookingCta: false,
      tag: 'AC-039-31 (US)',
    })
    await verifyCountryFlow(page, baseUrl, {
      country: 'CO',
      expectedSelect: 'CO',
      expectSpainEyebrow: true,
      expectEnsNis2: true,
      expectedCalUrl: DEFAULT_FALLBACK_URL,
      checkBookingCta: false,
      tag: 'AC-039-31 (CO fallback)',
    })
    log('AC-039-29…31 PASSED')
  } finally {
    await page.close()
  }
}

main().catch((error: Error) => {
  console.error(`[e2e:${TAG}] journey failed: ${error.message}`)
  process.exitCode = 1
})
