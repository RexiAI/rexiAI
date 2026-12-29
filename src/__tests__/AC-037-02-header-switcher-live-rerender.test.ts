import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveCookieConsent } from '../domain/cookieConsent'
import { validateContactForm } from '../domain/quizValidation'
import { CONSENT_BANNER_ID } from '../funnel/consentBanner'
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

function setupPage(url = 'https://www.rexi-ai.com/quiz', withConsent = true) {
  setWindowLocation(url)
  loadHtmlBody('quiz.html')
  if (withConsent) {
    saveCookieConsent('accepted')
  }
  const navigate = vi.fn()
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 202 })
  const fbq = vi.fn()
  ;(window as unknown as { fbq?: unknown }).fbq = fbq
  initQuizPage({ navigate, fetchImpl: fetchMock as unknown as typeof fetch })
  return { navigate, fetchMock, fbq }
}

function langButton(lang: 'es' | 'en'): HTMLButtonElement {
  const btn = document.querySelector<HTMLButtonElement>(`.lang-switch button[data-lang="${lang}"]`)
  if (!btn) {
    throw new Error(`Missing lang button ${lang}`)
  }
  return btn
}

function clickLang(lang: 'es' | 'en'): void {
  langButton(lang).click()
}

function assertConsentBannerInEnglish(): void {
  const banner = document.getElementById(CONSENT_BANNER_ID)
  expect(banner).not.toBeNull()
  expect(banner!.getAttribute('aria-label')).toBe(QUIZ_MESSAGES.en.consent.ariaLabel)
  expect(banner!.textContent).toContain(QUIZ_MESSAGES.en.consent.text)
  const bannerBtns = Array.from(banner!.querySelectorAll('button')).map((btn) => btn.textContent)
  expect(bannerBtns).toEqual([
    QUIZ_MESSAGES.en.consent.rejectLabel,
    QUIZ_MESSAGES.en.consent.acceptLabel,
  ])
}

function pickFirstOption(): void {
  document.querySelector<HTMLButtonElement>('.quiz-option')?.click()
  vi.advanceTimersByTime(300)
}

function answerAllFive(): void {
  for (let i = 0; i < 5; i += 1) {
    pickFirstOption()
  }
}

function submitForm(): void {
  document
    .getElementById('quiz-form')
    ?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
}

describe('AC-037 Task 2 — Quiz Header, Language Switcher & Live In-Place Re-rendering', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetFunnelGlobals()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    resetFunnelGlobals()
  })

  it('AC-037-05 — Header renders skip link, brand link, and accessible ES/EN switcher', () => {
    setupPage()
    const skip = document.querySelector<HTMLAnchorElement>('#skip-link.skip-link')!
    expect(skip).not.toBeNull()
    expect(skip.getAttribute('href')).toBe('#main')
    expect(skip.textContent).toBe('Saltar al contenido')

    const header = document.querySelector('header.quiz-header')!
    expect(header).not.toBeNull()
    expect(header.querySelector<HTMLAnchorElement>('a[href="/"]')).not.toBeNull()

    const switcher = header.querySelector<HTMLElement>('.lang-switch')!
    expect(switcher.getAttribute('role')).toBe('group')
    expect(switcher.getAttribute('aria-label')).toBe(QUIZ_MESSAGES.es.header.langGroupAriaLabel)
    expect(langButton('es').getAttribute('aria-pressed')).toBe('true')
    expect(langButton('en').getAttribute('aria-pressed')).toBe('false')
  })

  it('AC-037-06 — Live ES <-> EN toggle on a question step preserves step, answers, and updates consent banner', () => {
    setupPage('https://www.rexi-ai.com/quiz', false)
    expect(document.getElementById(CONSENT_BANNER_ID)).not.toBeNull()

    pickFirstOption()
    expect(textById('question-title')).toBe(QUIZ_MESSAGES.es.questions.ia_confidencial.title)

    clickLang('en')

    expect(document.documentElement.lang).toBe('en')
    expect(document.title).toBe(QUIZ_MESSAGES.en.documentTitle)
    expect(new URLSearchParams(window.location.search).get('lang')).toBe('en')
    expect(textById('skip-link')).toBe(QUIZ_MESSAGES.en.skipToContent)
    expect(textById('progress-text')).toBe('Question 2 of 5 · 40%')
    expect(textById('question-title')).toBe(QUIZ_MESSAGES.en.questions.ia_confidencial.title)
    expect(textById('back-btn')).toBe('Previous question')

    const optionTexts = Array.from(document.querySelectorAll('.quiz-option')).map(
      (btn) => btn.textContent
    )
    expect(optionTexts).toEqual(Object.values(QUIZ_MESSAGES.en.questions.ia_confidencial.options))
    assertConsentBannerInEnglish()
    expect(langButton('en').getAttribute('aria-pressed')).toBe('true')
    expect(langButton('es').getAttribute('aria-pressed')).toBe('false')

    document.getElementById('back-btn')!.click()
    const selectedOption = document.querySelector<HTMLButtonElement>('.quiz-option--selected')
    expect(selectedOption!.textContent).toBe(QUIZ_MESSAGES.en.questions.entorno.options.m365)
  })

  it('AC-037-07 — Live ES <-> EN toggle on the lead form preserves entered field values', () => {
    setupPage()
    answerAllFive()
    expect(hiddenById('form-screen')).toBe(false)

    setFieldValue('quiz-nombre', 'Marta Ruiz')
    setFieldValue('quiz-email', 'marta@norte.es')
    setFieldValue('quiz-telefono', '600123456')
    setFieldValue('quiz-empresa', 'Norte SA')

    clickLang('en')

    expect(hiddenById('form-screen')).toBe(false)
    expect(textById('form-title')).toBe(QUIZ_MESSAGES.en.leadForm.title)
    expect(textById('form-subtitle')).toBe(QUIZ_MESSAGES.en.leadForm.subtitle)
    expect(textById('label-nombre')).toBe(QUIZ_MESSAGES.en.leadForm.nameLabel)
    expect(textById('label-email')).toBe(QUIZ_MESSAGES.en.leadForm.emailLabel)
    expect(textById('label-telefono')).toBe(QUIZ_MESSAGES.en.leadForm.phoneLabel)
    expect(textById('label-empresa')).toBe(QUIZ_MESSAGES.en.leadForm.companyLabel)
    expect(textById('quiz-submit')).toBe(QUIZ_MESSAGES.en.leadForm.submitLabel)
    expect(textById('form-back')).toBe(QUIZ_MESSAGES.en.leadForm.backLabel)
    expect(textById('progress-text')).toBe('Final step · 100%')

    expect((document.getElementById('quiz-nombre') as HTMLInputElement).value).toBe('Marta Ruiz')
    expect((document.getElementById('quiz-email') as HTMLInputElement).value).toBe('marta@norte.es')
    expect((document.getElementById('quiz-telefono') as HTMLInputElement).value).toBe('600123456')
    expect((document.getElementById('quiz-empresa') as HTMLInputElement).value).toBe('Norte SA')
  })

  it('AC-037-08 — Lead form validation errors use the active locale and re-translate on toggle', () => {
    const { fetchMock } = setupPage('https://www.rexi-ai.com/quiz?lang=en')
    answerAllFive()
    submitForm()

    const emptyValues = {
      nombre: '',
      empresa: '',
      email: '',
      phonePrefix: '+34',
      phoneNumber: '',
      rol: 'yo' as const,
    }
    const enErrors = validateContactForm(emptyValues, true, 'en')
    expect(textById('error-nombre')).toBe(enErrors.nombre)
    expect(textById('error-email')).toBe(enErrors.email)
    expect(textById('error-telefono')).toBe(enErrors.telefono)
    expect(fetchMock).not.toHaveBeenCalled()

    clickLang('es')
    const esErrors = validateContactForm(emptyValues, true, 'es')
    expect(textById('error-nombre')).toBe(esErrors.nombre)
    expect(textById('error-email')).toBe(esErrors.email)
    expect(textById('error-telefono')).toBe(esErrors.telefono)
  })
})
