import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveCookieConsent } from '../domain/cookieConsent'
import { initQuizPage } from '../funnel/quizPage'
import { initResultPage } from '../funnel/resultPage'

import {
  flushPromises,
  loadHtmlBody,
  mockCal,
  resetFunnelGlobals,
  seedFunnelResult,
  setFieldValue,
  setWindowLocation,
} from './funnelTestKit'

const ROOT = process.cwd()

function readProjectFile(rel: string): string {
  return readFileSync(path.resolve(ROOT, rel), 'utf8')
}

function answerAllQuizQuestions(): void {
  const labels = [
    'Microsoft 365 (Teams',
    'El equipo usa IA pública',
    'Presión normativa o de clientes',
    'Entre 50 y 150 personas',
    'En los próximos 2–3 meses',
  ]
  for (const label of labels) {
    const btn = Array.from(document.querySelectorAll<HTMLButtonElement>('.quiz-option')).find(
      (b) => (b.textContent ?? '').includes(label)
    )
    btn?.click()
    vi.advanceTimersByTime(300)
  }
}

describe('AC-040 Tasks 3 & 4 — Internal navigation, E2E, docs, and build outputs', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-28T10:00:00Z'))
    resetFunnelGlobals()
    saveCookieConsent('accepted')
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    resetFunnelGlobals()
  })

  it('AC-040-10 — Quiz submission navigates to /result and never /resultado', async () => {
    setWindowLocation('https://www.rexi-ai.com/quiz')
    loadHtmlBody('quiz.html')
    const navigate = vi.fn()
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 202 })
    ;(window as unknown as { fbq?: unknown }).fbq = vi.fn()
    initQuizPage({ navigate, fetchImpl: fetchMock as unknown as typeof fetch })

    answerAllQuizQuestions()
    setFieldValue('quiz-nombre', 'Marta Ruiz')
    setFieldValue('quiz-email', 'marta@norte.es')
    setFieldValue('quiz-phone-prefix', '+34')
    setFieldValue('quiz-telefono', '600123456')
    setFieldValue('quiz-empresa', 'Norte SA')

    document
      .getElementById('quiz-form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    await flushPromises()
    vi.advanceTimersByTime(4500)

    expect(navigate).toHaveBeenCalledWith('/result')
    expect(navigate).not.toHaveBeenCalledWith('/resultado')
  })

  it('AC-040-11 — Cal.com booking completion navigates to /thank-you and never /gracias', async () => {
    seedFunnelResult()
    setWindowLocation('https://www.rexi-ai.com/result')
    loadHtmlBody('result.html')
    const navigate = vi.fn()
    const fbq = vi.fn()
    ;(window as unknown as { fbq?: unknown }).fbq = fbq
    const cal = mockCal()
    const configFetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ country: 'ES', calendarUrlDefault: null, calendarUrlsByCountry: {} }),
    }) as unknown as typeof fetch

    initResultPage({ navigate, configFetchImpl })
    await flushPromises()
    cal.dispatch('bookingSuccessfulV2', { startTime: '2027-01-15T10:00:00Z' })
    expect(JSON.parse(localStorage.getItem('diag_cita') ?? '{}')).toEqual({
      inicio: '2027-01-15T10:00:00Z',
    })
    vi.advanceTimersByTime(600)

    expect(navigate).toHaveBeenCalledWith('/thank-you')
    expect(navigate).not.toHaveBeenCalledWith('/gracias')
  })

  it('AC-040-12 — Missing stored result redirects to /quiz and no legacy navigate calls remain', () => {
    setWindowLocation('https://www.rexi-ai.com/result')
    loadHtmlBody('result.html')
    const navigate = vi.fn()
    initResultPage({ navigate })
    expect(navigate).toHaveBeenCalledWith('/quiz')

    const funnelDir = path.resolve(ROOT, 'src/funnel')
    for (const entry of readdirSync(funnelDir)) {
      if (!entry.endsWith('.ts')) continue
      const source = readFileSync(path.join(funnelDir, entry), 'utf8')
      expect(source, entry).not.toContain("navigate('/resultado')")
      expect(source, entry).not.toContain("navigate('/gracias')")
    }
  })

  it('AC-040-13 — E2E geo-routing script verifies /result navigation', () => {
    const e2e = readProjectFile('tests/e2e/geo-routing-and-legal.e2e.ts')
    expect(e2e).toContain("window.location.pathname.includes('/result')")
    expect(e2e).not.toContain("window.location.pathname.includes('/resultado')")
  })

  it('AC-040-14 — Funnel documentation reflects canonical English URLs', () => {
    const readme = readProjectFile('README.md')
    expect(readme).toContain('/result')
    expect(readme).toContain('/thank-you')
    expect(readme).toContain('http://localhost:5173/result')
    expect(readme).toContain('http://localhost:5173/thank-you')

    const doc = readProjectFile('docs/migracion-quiz/02-cal-com-y-make.md')
    expect(doc).toContain('https://www.rexi-ai.com/thank-you')
  })

  it('AC-040-15 — All renamed entrypoints, modules, routes, and redirects have zero stale references', () => {
    const viteConfig = readProjectFile('vite.config.ts')
    expect(viteConfig).toContain("result: 'result.html'")
    expect(viteConfig).toContain("thankYou: 'thank-you.html'")
    expect(existsSync(path.resolve(ROOT, 'result.html'))).toBe(true)
    expect(existsSync(path.resolve(ROOT, 'thank-you.html'))).toBe(true)
    expect(existsSync(path.resolve(ROOT, 'resultado.html'))).toBe(false)
    expect(existsSync(path.resolve(ROOT, 'gracias.html'))).toBe(false)
    if (existsSync(path.resolve(ROOT, 'dist/index.html'))) {
      expect(existsSync(path.resolve(ROOT, 'dist/result.html'))).toBe(true)
      expect(existsSync(path.resolve(ROOT, 'dist/thank-you.html'))).toBe(true)
      expect(existsSync(path.resolve(ROOT, 'dist/resultado.html'))).toBe(false)
      expect(existsSync(path.resolve(ROOT, 'dist/gracias.html'))).toBe(false)
    }
  })
})
