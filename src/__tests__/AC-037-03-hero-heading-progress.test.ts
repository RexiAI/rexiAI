import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveCookieConsent } from '../domain/cookieConsent'
import { initQuizPage } from '../funnel/quizPage'
import { QUIZ_MESSAGES } from '../i18n/quizMessages'

import {
  hiddenById,
  loadHtmlBody,
  resetFunnelGlobals,
  setFieldValue,
  setWindowLocation,
  textById,
} from './funnelTestKit'

function setupPage(url = 'https://www.rexi-ai.com/quiz') {
  setWindowLocation(url)
  loadHtmlBody('quiz.html')
  saveCookieConsent('accepted')
  const navigate = vi.fn()
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 202 })
  ;(window as unknown as { fbq?: unknown }).fbq = vi.fn()
  initQuizPage({ navigate, fetchImpl: fetchMock as unknown as typeof fetch })
  return { navigate, fetchMock }
}

function pickOption(index: number): void {
  const buttons = document.querySelectorAll<HTMLButtonElement>('.quiz-option')
  buttons[index]?.click()
  vi.advanceTimersByTime(300)
}

function visibleH1Count(): number {
  return Array.from(document.querySelectorAll('h1')).filter(
    (el) => !el.closest('[hidden]') && !el.hidden
  ).length
}

function assertProgressSeries(
  lang: 'es' | 'en',
  eyebrow: string,
  formatLabel: (step: number, pct: number) => string
): void {
  resetFunnelGlobals()
  setupPage(`https://www.rexi-ai.com/quiz?lang=${lang}`)
  for (let step = 1; step <= 5; step += 1) {
    const pct = step * 20
    expect(hiddenById('progress')).toBe(false)
    expect(textById('progress-eyebrow')).toBe(eyebrow)
    expect(textById('progress-text')).toBe(formatLabel(step, pct))
    const bar = document.getElementById('progress-bar') as HTMLProgressElement
    expect(bar.tagName).toBe('PROGRESS')
    expect(bar.max).toBe(100)
    expect(bar.value).toBe(pct)
    if (step < 5) {
      pickOption(0)
    }
  }
}

describe('AC-037 Task 3 — Step-1-Only Hero, Heading Hierarchy & Compact Progress Bar', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetFunnelGlobals()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    resetFunnelGlobals()
  })

  it('AC-037-09 — Step 1 shows centered .quiz-hero and omits legacy eyebrow pill and SVG illustration', () => {
    setupPage()
    expect(hiddenById('quiz-hero')).toBe(false)
    const heroH1 = document.querySelector('#quiz-hero h1#quiz-hero-title')
    expect(heroH1).not.toBeNull()
    expect(heroH1?.querySelector('.quiz-hero__lead')?.textContent).toBe(
      QUIZ_MESSAGES.es.hero.titleLead
    )
    expect(heroH1?.querySelector('.quiz-hero__accent')?.textContent).toBe(
      QUIZ_MESSAGES.es.hero.titleAccent
    )
    expect(textById('quiz-hero-subtitle')).toBe(QUIZ_MESSAGES.es.hero.subtitle)

    const qTitle = document.getElementById('question-title')
    expect(qTitle?.tagName).toBe('H2')
    expect(visibleH1Count()).toBe(1)

    expect(document.querySelector('.funnel-eyebrow')).toBeNull()
    expect(document.querySelector('.funnel-eyebrow__dot')).toBeNull()
    expect(document.querySelector('.funnel-illustration')).toBeNull()
  })

  it('AC-037-10 — Steps 2-5 hide .quiz-hero and promote the question card title to <h1>', () => {
    setupPage()
    pickOption(0)

    expect(hiddenById('quiz-hero')).toBe(true)
    const qTitle = document.getElementById('question-title')
    expect(qTitle?.tagName).toBe('H1')
    expect(qTitle?.classList.contains('funnel-card__title')).toBe(true)
    expect(qTitle?.textContent).toBe(QUIZ_MESSAGES.es.questions.ia_confidencial.title)
    expect(visibleH1Count()).toBe(1)
  })

  it('AC-037-11 — Compact .quiz-progress updates across steps 1-5 with native <progress>', () => {
    assertProgressSeries('es', 'TU DIAGNÓSTICO', (step, pct) => `Pregunta ${step} de 5 · ${pct}%`)
    assertProgressSeries('en', 'YOUR DIAGNOSTIC', (step, pct) => `Question ${step} of 5 · ${pct}%`)
  })

  it('AC-037-12 — Progress bar stays visible on the lead form and hides on exit and preparing screens', () => {
    setupPage()
    for (let i = 0; i < 5; i += 1) {
      pickOption(0)
    }
    expect(hiddenById('form-screen')).toBe(false)
    expect(hiddenById('quiz-hero')).toBe(true)
    expect(hiddenById('progress')).toBe(false)
    expect(textById('progress-text')).toBe('Último paso · 100%')
    expect((document.getElementById('progress-bar') as HTMLProgressElement).value).toBe(100)
    expect(visibleH1Count()).toBe(1)

    setFieldValue('quiz-nombre', 'Marta Ruiz')
    setFieldValue('quiz-email', 'marta@norte.es')
    setFieldValue('quiz-telefono', '600123456')
    document
      .getElementById('quiz-form')
      ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
    expect(hiddenById('prep-screen')).toBe(false)
    expect(hiddenById('progress')).toBe(true)
    expect(hiddenById('quiz-hero')).toBe(true)
    expect(visibleH1Count()).toBe(1)

    resetFunnelGlobals()
    setupPage()
    pickOption(3)
    expect(hiddenById('exit-screen')).toBe(false)
    expect(hiddenById('progress')).toBe(true)
    expect(hiddenById('quiz-hero')).toBe(true)
    expect(visibleH1Count()).toBe(1)
  })
})
