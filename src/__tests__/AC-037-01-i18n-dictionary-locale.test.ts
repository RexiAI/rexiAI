import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { applyQuizLocale, QUIZ_LOCALE_STORAGE_KEY, resolveQuizLocale } from '../funnel/quizLocale'
import { QUIZ_QUESTIONS } from '../funnel/quizQuestions'
import { QUIZ_MESSAGES, type QuizMessages } from '../i18n/quizMessages'
import { QUIZ_EN } from '../i18n/quizMessagesEn'
import { QUIZ_ES } from '../i18n/quizMessagesEs'

import { resetFunnelGlobals, setWindowLocation } from './funnelTestKit'

function assertNonEmptyMessages(messages: QuizMessages): void {
  expect(messages.documentTitle.trim().length).toBeGreaterThan(0)
  expect(messages.skipToContent.trim().length).toBeGreaterThan(0)
  expect(messages.header.brandLabel.trim().length).toBeGreaterThan(0)
  expect(messages.header.homeAriaLabel.trim().length).toBeGreaterThan(0)
  expect(messages.header.langGroupAriaLabel.trim().length).toBeGreaterThan(0)
  expect(messages.header.esLabel.trim().length).toBeGreaterThan(0)
  expect(messages.header.enLabel.trim().length).toBeGreaterThan(0)
  expect(messages.hero.titleLead.trim().length).toBeGreaterThan(0)
  expect(messages.hero.titleAccent.trim().length).toBeGreaterThan(0)
  expect(messages.hero.subtitle.trim().length).toBeGreaterThan(0)
  expect(messages.progress.eyebrow.trim().length).toBeGreaterThan(0)
  expect(messages.progress.stepLabel(1, 5, 20).trim().length).toBeGreaterThan(0)
  expect(messages.progress.finalStepLabel.trim().length).toBeGreaterThan(0)
  expect(messages.progress.ariaLabel.trim().length).toBeGreaterThan(0)
  expect(messages.backLabel.trim().length).toBeGreaterThan(0)
  expect(messages.exit.title.trim().length).toBeGreaterThan(0)
  expect(messages.exit.body.trim().length).toBeGreaterThan(0)
  expect(messages.exit.backLabel.trim().length).toBeGreaterThan(0)
  expect(messages.leadForm.title.trim().length).toBeGreaterThan(0)
  expect(messages.leadForm.subtitle.trim().length).toBeGreaterThan(0)
  expect(messages.leadForm.nameLabel.trim().length).toBeGreaterThan(0)
  expect(messages.leadForm.emailLabel.trim().length).toBeGreaterThan(0)
  expect(messages.leadForm.phoneLabel.trim().length).toBeGreaterThan(0)
  expect(messages.leadForm.phonePrefixAria.trim().length).toBeGreaterThan(0)
  expect(messages.leadForm.phonePlaceholder.trim().length).toBeGreaterThan(0)
  expect(messages.leadForm.companyLabel.trim().length).toBeGreaterThan(0)
  expect(messages.leadForm.backLabel.trim().length).toBeGreaterThan(0)
  expect(messages.leadForm.submitLabel.trim().length).toBeGreaterThan(0)
  expect(messages.leadForm.legalLead.trim().length).toBeGreaterThan(0)
  expect(messages.leadForm.legalLink.trim().length).toBeGreaterThan(0)
  expect(messages.loading.title.trim().length).toBeGreaterThan(0)
  expect(messages.loading.steps).toHaveLength(3)
  for (const step of messages.loading.steps) {
    expect(step.trim().length).toBeGreaterThan(0)
  }
  expect(messages.consent.ariaLabel.trim().length).toBeGreaterThan(0)
  expect(messages.consent.text.trim().length).toBeGreaterThan(0)
  expect(messages.consent.rejectLabel.trim().length).toBeGreaterThan(0)
  expect(messages.consent.acceptLabel.trim().length).toBeGreaterThan(0)
  expect(messages.pixel.contentName.trim().length).toBeGreaterThan(0)
}

describe('AC-037 Task 1 — Typed ES/EN Quiz Dictionary & Locale Resolver', () => {
  beforeEach(() => {
    resetFunnelGlobals()
    setWindowLocation('https://www.rexi-ai.com/quiz')
  })

  afterEach(() => {
    vi.restoreAllMocks()
    resetFunnelGlobals()
  })

  it('AC-037-01 — Typed ES/EN dictionary parity and unchanged Spanish questions', () => {
    expect(QUIZ_MESSAGES.es).toBe(QUIZ_ES)
    expect(QUIZ_MESSAGES.en).toBe(QUIZ_EN)
    assertNonEmptyMessages(QUIZ_MESSAGES.es)
    assertNonEmptyMessages(QUIZ_MESSAGES.en)

    let totalOptions = 0
    for (const question of QUIZ_QUESTIONS) {
      const esQ = QUIZ_MESSAGES.es.questions[question.id]
      const enQ = QUIZ_MESSAGES.en.questions[question.id]
      expect(esQ.title).toBe(question.title)
      expect(enQ.title.trim().length).toBeGreaterThan(0)
      expect(enQ.title).not.toBe(esQ.title)

      for (const option of question.options) {
        totalOptions += 1
        expect(esQ.options[option.value]).toBe(option.label)
        expect(enQ.options[option.value]?.trim().length).toBeGreaterThan(0)
      }
    }
    expect(totalOptions).toBe(20)
    expect(QUIZ_MESSAGES.en.questions.entorno.options.otro).not.toBe(
      QUIZ_MESSAGES.es.questions.entorno.options.otro
    )
  })

  it('AC-037-02 — Locale resolution precedence (?lang= > localStorage > es)', () => {
    localStorage.setItem(QUIZ_LOCALE_STORAGE_KEY, 'es')
    setWindowLocation('https://www.rexi-ai.com/quiz?lang=en')
    expect(resolveQuizLocale()).toBe('en')

    localStorage.setItem(QUIZ_LOCALE_STORAGE_KEY, 'en')
    setWindowLocation('https://www.rexi-ai.com/quiz')
    expect(resolveQuizLocale()).toBe('en')

    localStorage.removeItem(QUIZ_LOCALE_STORAGE_KEY)
    setWindowLocation('https://www.rexi-ai.com/quiz')
    expect(resolveQuizLocale()).toBe('es')
  })

  it('AC-037-03 — Invalid locale values fall back cleanly', () => {
    localStorage.setItem(QUIZ_LOCALE_STORAGE_KEY, 'de')
    setWindowLocation('https://www.rexi-ai.com/quiz?lang=fr')
    expect(() => resolveQuizLocale()).not.toThrow()
    expect(resolveQuizLocale()).toBe('es')

    localStorage.setItem(QUIZ_LOCALE_STORAGE_KEY, 'en')
    setWindowLocation('https://www.rexi-ai.com/quiz?lang=invalid')
    expect(resolveQuizLocale()).toBe('en')
  })

  it('AC-037-04 — Applying locale syncs storage, URL, <html lang>, and <title> without reload', () => {
    setWindowLocation('https://www.rexi-ai.com/quiz?utm_source=meta&utm_campaign=dlp#top')
    applyQuizLocale('en')

    expect(localStorage.getItem(QUIZ_LOCALE_STORAGE_KEY)).toBe('en')
    const params = new URLSearchParams(window.location.search)
    expect(params.get('lang')).toBe('en')
    expect(params.get('utm_source')).toBe('meta')
    expect(params.get('utm_campaign')).toBe('dlp')
    expect(window.location.hash).toBe('#top')
    expect(document.documentElement.lang).toBe('en')
    expect(document.title).toBe(QUIZ_MESSAGES.en.documentTitle)
  })

  it('falls back to es when localStorage throws', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage blocked')
    })
    setWindowLocation('https://www.rexi-ai.com/quiz')
    expect(resolveQuizLocale()).toBe('es')
    expect(() => applyQuizLocale('en')).not.toThrow()
    expect(document.documentElement.lang).toBe('en')
  })
})
