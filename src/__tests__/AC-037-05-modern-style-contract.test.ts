import { readFileSync } from 'node:fs'
import path from 'node:path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveCookieConsent } from '../domain/cookieConsent'
import { readAttribution } from '../domain/quizTracking'
import { initQuizPage } from '../funnel/quizPage'
import { buildQuizPayload } from '../funnel/quizPayload'
import type { FunnelAnswers } from '../funnel/quizQuestions'
import { QUIZ_MESSAGES } from '../i18n/quizMessages'

import {
  fbqEvents,
  flushPromises,
  hiddenById,
  loadHtmlBody,
  resetFunnelGlobals,
  setFieldValue,
  setWindowLocation,
  textById,
} from './funnelTestKit'

const ANSWERS: FunnelAnswers = {
  entorno: 'm365',
  ia_confidencial: 'sin_controles',
  normativa_brechas: 'exigencia_normativa',
  empleados: '50_150',
  urgencia: '3-meses',
}

function readProjectFile(rel: string): string {
  return readFileSync(path.resolve(process.cwd(), rel), 'utf8')
}

function pickOption(index: number): void {
  document.querySelectorAll<HTMLButtonElement>('.quiz-option')[index]?.click()
  vi.advanceTimersByTime(300)
}

function eventNames(fbq: ReturnType<typeof vi.fn>): string[] {
  return fbqEvents(fbq)
    .map((call) => call[1])
    .filter((name): name is string => typeof name === 'string' && name !== 'PageView')
}

describe('AC-037 Task 5 — Modern Slate/Navy Design System, Clean Option Cards & Unchanged Contract', () => {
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

  it('AC-037-17 — Clean .quiz-option buttons render without legacy radio dots', () => {
    setWindowLocation('https://www.rexi-ai.com/quiz')
    loadHtmlBody('quiz.html')
    ;(window as unknown as { fbq?: unknown }).fbq = vi.fn()
    initQuizPage({ navigate: vi.fn(), fetchImpl: vi.fn() as unknown as typeof fetch })

    const buttons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('#question-options button')
    )
    expect(buttons).toHaveLength(4)
    expect(document.querySelector('.funnel-option__radio')).toBeNull()
    for (const button of buttons) {
      expect(button.classList.contains('quiz-option')).toBe(true)
      expect(button.type).toBe('button')
      expect(button.getAttribute('aria-pressed')).toBe('false')
      expect(button.textContent?.trim().length).toBeGreaterThan(0)
    }
  })

  it('AC-037-18 — Slate/Navy tokens, .quiz-shell, focus-visible, and reduced-motion styles are defined', () => {
    const css = `${readProjectFile('src/funnel/funnel.css')}\n${readProjectFile('src/funnel/quizPage.css')}`
    expect(css).toContain('.quiz-shell')
    expect(css).toContain('760px')
    for (const token of [
      '#0f3d5e',
      '#0a2a42',
      '#f0f5f9',
      '#0f172a',
      '#475569',
      '#e2e8f0',
      '#f8fafc',
      '#ffffff',
    ]) {
      expect(css.toLowerCase()).toContain(token)
    }
    expect(css).not.toContain('prefers-color-scheme: dark')
    expect(css).toContain('.quiz-option')
    expect(css).toContain('min-height: 46px')
    expect(css).toContain('.btn-secondary')
    expect(css).toContain('min-height: 44px')
    expect(css).toContain(':focus-visible')
    expect(css).toContain('2px solid #0f3d5e')
    expect(css).toContain('prefers-reduced-motion: reduce')
  })

  it('AC-037-19 — Scoring, payload, webhook, Meta Pixel, storage, and /resultado redirect remain unchanged in ES and EN', async () => {
    setWindowLocation('https://www.rexi-ai.com/quiz?lang=en')
    loadHtmlBody('quiz.html')
    const navigate = vi.fn()
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 202 })
    const fbq = vi.fn()
    ;(window as unknown as { fbq?: unknown }).fbq = fbq
    initQuizPage({ navigate, fetchImpl: fetchMock as unknown as typeof fetch })

    pickOption(0) // m365
    pickOption(0) // sin_controles
    pickOption(0) // exigencia_normativa
    pickOption(1) // 50_150
    pickOption(1) // 3-meses

    setFieldValue('quiz-nombre', 'Marta Ruiz')
    setFieldValue('quiz-email', 'marta@norte.es')
    setFieldValue('quiz-phone-prefix', '+34')
    setFieldValue('quiz-telefono', '600123456')
    setFieldValue('quiz-empresa', 'Norte SA')

    document
      .getElementById('quiz-form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    await flushPromises()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [
      string,
      { headers: Record<string, string>; body: string },
    ]
    expect(url).toBe('/api/quiz-submit')
    expect(init.headers['Content-Type']).toBe('application/json')
    expect(init.headers['Idempotency-Key']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    )
    const body = JSON.parse(init.body) as Record<string, unknown>
    expect(body).toEqual(
      buildQuizPayload({
        answers: ANSWERS,
        contact: {
          nombre: 'Marta Ruiz',
          empresa: 'Norte SA',
          email: 'marta@norte.es',
          telefono: '+34 600123456',
          country: 'ES',
        },
        attribution: readAttribution(),
        metaCookies: { fbp: '', fbc: '' },
        eventSourceUrl: window.location.href,
      })
    )
    expect(body.score).toBe(98)
    expect(body.encaja).toBe(true)

    const stored = JSON.parse(localStorage.getItem('diag_result') ?? '{}') as Record<
      string,
      unknown
    >
    expect(stored.score).toBe(98)
    expect(stored.encaja).toBe(true)
    expect(stored.answers).toEqual(ANSWERS)

    expect(eventNames(fbq)).toEqual([
      'InitiateCheckout',
      'QuizPregunta1',
      'QuizPregunta2',
      'QuizPregunta3',
      'QuizPregunta4',
      'QuizPregunta5',
      'QuizFormularioVisto',
      'QuizFormularioEnviado',
    ])

    expect(hiddenById('prep-screen')).toBe(false)
    expect(textById('prep-title')).toBe(QUIZ_MESSAGES.en.loading.title)
    vi.advanceTimersByTime(4499)
    expect(navigate).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(navigate).toHaveBeenCalledWith('/resultado')
  })

  it('AC-037-20 — Single-viewport layout structure without legacy header bloat', () => {
    const html = readProjectFile('quiz.html')
    const css = readProjectFile('src/funnel/quizPage.css')
    const viteConfig = readProjectFile('vite.config.ts')

    expect(html).toContain('class="quiz-header"')
    expect(html).toContain('id="quiz-hero"')
    expect(html).toContain('<progress')
    expect(html).not.toContain('funnel-eyebrow')
    expect(html).not.toContain('funnel-illustration')
    expect(css).toContain('57px')
    expect(css).toContain('height: 8px')
    expect(viteConfig).toContain("quiz: 'quiz.html'")
    expect(viteConfig).toContain("resultado: 'resultado.html'")
    expect(viteConfig).toContain("gracias: 'gracias.html'")
  })
})
