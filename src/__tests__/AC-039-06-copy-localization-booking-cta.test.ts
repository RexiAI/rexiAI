// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { act, cleanup, render } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { BookingSection } from '../components/BookingSection'
import { initQuizPage } from '../funnel/quizPage'
import { I18nProvider } from '../i18n/I18nContext'

const QUIZ_HTML = readFileSync(resolve(process.cwd(), 'quiz.html'), 'utf8')

function mountQuizDom(): void {
  const match = QUIZ_HTML.match(/<body[^>]*>([\s\S]*)<\/body>/i)
  document.body.innerHTML = match ? match[1]! : QUIZ_HTML
}

async function flushMicrotasks(): Promise<void> {
  await new Promise((r) => setTimeout(r, 0))
  await new Promise((r) => setTimeout(r, 0))
}

async function renderHeroWithCountry(country: string, locale: 'es' | 'en') {
  localStorage.setItem('rexi-locale', locale)
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        billingEnabled: true,
        country,
        calendarUrlDefault: null,
        calendarUrlsByCountry: {},
      }),
    }),
  )
  vi.resetModules()
  const { I18nProvider: FreshI18nProvider } = await import('../i18n/I18nContext')
  const { Hero } = await import('../components/Hero')
  const view = render(createElement(FreshI18nProvider, null, createElement(Hero)))
  await act(async () => {
    await flushMicrotasks()
  })
  return view
}

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.resetModules()
  document.body.innerHTML = ''
})

async function openNormativaQuestion(country: string): Promise<void> {
  mountQuizDom()
  const configFetchImpl = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ country }),
  }) as unknown as typeof fetch

  initQuizPage({ configFetchImpl, navigate: vi.fn() })
  await vi.advanceTimersByTimeAsync(10)
  document.querySelector<HTMLButtonElement>('.quiz-option')!.click()
  await vi.advanceTimersByTimeAsync(350)
  document.querySelector<HTMLButtonElement>('.quiz-option')!.click()
  await vi.advanceTimersByTimeAsync(350)
}

function firstOptionText(): string {
  return document.querySelector<HTMLButtonElement>('.quiz-option')!.textContent ?? ''
}

describe('AC-039-06: Country-aware hero & quiz copy localization and #booking single CTA', () => {
  it.each(['MX', 'US'])(
    'AC-039-24 — Hero eyebrow omits Spain geography for %s visitors in ES and EN',
    async (country) => {
      const esView = await renderHeroWithCountry(country, 'es')
      const esEyebrow = esView.container.querySelector('.hero-eyebrow')!.textContent ?? ''
      expect(esEyebrow).not.toContain('en España')
      expect(esEyebrow).toBe(
        'Prevención de fuga de datos (DLP) y automatización segura · Pymes B2B',
      )
      cleanup()

      const enView = await renderHeroWithCountry(country, 'en')
      const enEyebrow = enView.container.querySelector('.hero-eyebrow')!.textContent ?? ''
      expect(enEyebrow).not.toContain('in Spain')
      expect(enEyebrow).toBe('Data loss prevention (DLP) and secure automation · B2B SMEs')
    },
  )

  it.each(['ES', 'FR'])(
    'AC-039-25 — Hero eyebrow retains Spain geography for %s visitors in ES and EN',
    async (country) => {
      const esView = await renderHeroWithCountry(country, 'es')
      expect(esView.container.querySelector('.hero-eyebrow')!.textContent).toContain('en España')
      cleanup()

      const enView = await renderHeroWithCountry(country, 'en')
      expect(enView.container.querySelector('.hero-eyebrow')!.textContent).toContain('in Spain')
    },
  )

  it.each(['MX', 'US'])(
    'AC-039-26 — Quiz normativa_brechas option omits ENS and NIS2 for %s visitors in ES and EN',
    async (country) => {
      vi.useFakeTimers()
      await openNormativaQuestion(country)

      const esFirstOption = firstOptionText()
      expect(esFirstOption).not.toContain('ENS')
      expect(esFirstOption).not.toContain('NIS2')
      expect(esFirstOption).toContain('SOC 2')

      document.querySelector<HTMLButtonElement>('.lang-switch button[data-lang="en"]')!.click()
      const enFirstOption = firstOptionText()
      expect(enFirstOption).not.toContain('ENS')
      expect(enFirstOption).not.toContain('NIS2')
      expect(enFirstOption).toContain('SOC 2')
      vi.useRealTimers()
    },
  )

  it('AC-039-27 — Quiz normativa_brechas option retains ENS and NIS2 for ES visitors', async () => {
    vi.useFakeTimers()
    await openNormativaQuestion('ES')

    const esFirstOption = firstOptionText()
    expect(esFirstOption).toContain('ENS')
    expect(esFirstOption).toContain('NIS2')

    document.querySelector<HTMLButtonElement>('.lang-switch button[data-lang="en"]')!.click()
    const enFirstOption = firstOptionText()
    expect(enFirstOption).toContain('ENS')
    expect(enFirstOption).toContain('NIS2')
    vi.useRealTimers()
  })

  it.each(['es', 'en'] as const)(
    'AC-039-28 — Home #booking removes legacy manual-hours copy and renders a single /quiz CTA (%s)',
    (locale) => {
      localStorage.setItem('rexi-locale', locale)
      const { container } = render(createElement(I18nProvider, null, createElement(BookingSection)))

      const booking = container.querySelector('#booking')!
      expect(booking).not.toBeNull()
      const text = (booking.textContent ?? '').toLowerCase()
      expect(text).not.toContain('horas manuales')
      expect(text).not.toContain('annual manual hours')
      expect(text).not.toContain('formulario anterior')
      expect(text).not.toContain('legacy booking form')

      const actions = booking.querySelectorAll('.booking-cta-card__actions a')
      expect(actions).toHaveLength(1)
      expect(actions[0]!.getAttribute('href')).toBe('/quiz')
      expect(booking.querySelector('.booking-cta-card__secondary')).toBeNull()
      expect(booking.querySelector('a[href*="cal.com"]')).toBeNull()
    },
  )
})
