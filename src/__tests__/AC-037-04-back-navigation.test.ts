import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveCookieConsent } from '../domain/cookieConsent'
import { initQuizPage } from '../funnel/quizPage'
import { QUIZ_MESSAGES } from '../i18n/quizMessages'

import {
  clickById,
  hiddenById,
  loadHtmlBody,
  resetFunnelGlobals,
  setWindowLocation,
  textById,
} from './funnelTestKit'

function setupPage(url = 'https://www.rexi-ai.com/quiz') {
  setWindowLocation(url)
  loadHtmlBody('quiz.html')
  saveCookieConsent('accepted')
  ;(window as unknown as { fbq?: unknown }).fbq = vi.fn()
  initQuizPage({
    navigate: vi.fn(),
    fetchImpl: vi.fn().mockResolvedValue({ ok: true, status: 202 }) as unknown as typeof fetch,
  })
}

function pickOption(index: number): void {
  document.querySelectorAll<HTMLButtonElement>('.quiz-option')[index]?.click()
  vi.advanceTimersByTime(300)
}

describe('AC-037 Task 4 — Pregunta anterior Navigation & Selected-Option Restoration', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetFunnelGlobals()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    resetFunnelGlobals()
  })

  it('AC-037-13 — Back button visibility and localized label on steps 1-5', () => {
    setupPage('https://www.rexi-ai.com/quiz?lang=es')
    const backBtn = document.getElementById('back-btn')
    expect(backBtn?.closest('.quiz-nav')).not.toBeNull()
    expect(hiddenById('back-btn')).toBe(true)

    pickOption(0)
    expect(hiddenById('back-btn')).toBe(false)
    expect(backBtn?.classList.contains('btn-secondary')).toBe(true)
    expect(textById('back-btn')).toBe('Pregunta anterior')

    document.querySelector<HTMLButtonElement>('.lang-switch button[data-lang="en"]')?.click()
    expect(textById('back-btn')).toBe('Previous question')
  })

  it('AC-037-14 — Navigating back to step 1 restores .quiz-hero, <h2>, and selected option', () => {
    setupPage()
    pickOption(0)
    expect(hiddenById('quiz-hero')).toBe(true)

    clickById('back-btn')
    expect(hiddenById('quiz-hero')).toBe(false)
    expect(document.getElementById('question-title')?.tagName).toBe('H2')
    expect(hiddenById('back-btn')).toBe(true)

    const options = Array.from(document.querySelectorAll<HTMLButtonElement>('.quiz-option'))
    expect(options).toHaveLength(4)
    expect(options[0].getAttribute('aria-pressed')).toBe('true')
    expect(options[0].classList.contains('quiz-option--selected')).toBe(true)
    expect(options[0].textContent).toBe(QUIZ_MESSAGES.es.questions.entorno.options.m365)
    for (const other of options.slice(1)) {
      expect(other.getAttribute('aria-pressed')).toBe('false')
    }
  })

  it('AC-037-15 — Navigating back from the lead form returns to step 5 with answer selected', () => {
    setupPage()
    pickOption(0)
    pickOption(0)
    pickOption(0)
    pickOption(1)
    pickOption(1) // '3-meses'
    expect(hiddenById('form-screen')).toBe(false)

    clickById('form-back')
    expect(hiddenById('form-screen')).toBe(true)
    expect(hiddenById('question-card')).toBe(false)
    expect(textById('question-title')).toBe(QUIZ_MESSAGES.es.questions.urgencia.title)
    expect(hiddenById('progress')).toBe(false)
    expect(textById('progress-text')).toBe('Pregunta 5 de 5 · 100%')

    const options = Array.from(document.querySelectorAll<HTMLButtonElement>('.quiz-option'))
    expect(options[1].getAttribute('aria-pressed')).toBe('true')
    expect(options[1].classList.contains('quiz-option--selected')).toBe(true)
    expect(options[1].textContent).toBe(QUIZ_MESSAGES.es.questions.urgencia.options['3-meses'])
  })

  it('AC-037-16 — Navigating back from the exit screen resets answers and restores step 1', () => {
    setupPage()
    pickOption(3) // 'otro'
    expect(hiddenById('exit-screen')).toBe(false)

    clickById('exit-back')
    expect(hiddenById('exit-screen')).toBe(true)
    expect(hiddenById('quiz-hero')).toBe(false)
    expect(hiddenById('progress')).toBe(false)
    expect(hiddenById('question-card')).toBe(false)

    const options = Array.from(document.querySelectorAll<HTMLButtonElement>('.quiz-option'))
    expect(options).toHaveLength(4)
    for (const option of options) {
      expect(option.getAttribute('aria-pressed')).toBe('false')
      expect(option.classList.contains('quiz-option--selected')).toBe(false)
    }
  })
})
