import type { Locale } from '../i18n/dictionary'
import { QUIZ_MESSAGES } from '../i18n/quizMessages'

import { byId } from './dom'
import { renderCurrent, type QuizContext } from './quizFlow'
import { fetchFunnelSiteConfig } from './siteConfigClient'

export const QUIZ_COUNTRY_CODES = ['ES', 'MX', 'US', 'CO', 'AR', 'PT', 'FR', 'GB', 'OTHER'] as const
export type QuizCountryCode = (typeof QUIZ_COUNTRY_CODES)[number]

const COUNTRY_TO_PREFIX: Readonly<Record<string, string>> = {
  ES: '+34',
  MX: '+52',
  US: '+1',
  CO: '+57',
  AR: '+54',
  PT: '+351',
  FR: '+33',
  GB: '+44',
}

const PREFIX_TO_COUNTRY: Readonly<Record<string, QuizCountryCode>> = {
  '+34': 'ES',
  '+52': 'MX',
  '+1': 'US',
  '+57': 'CO',
  '+54': 'AR',
  '+351': 'PT',
  '+33': 'FR',
  '+44': 'GB',
}

export function normalizeSelectableCountry(code?: string): QuizCountryCode {
  const clean = code?.trim().toUpperCase() ?? ''
  return (QUIZ_COUNTRY_CODES as readonly string[]).includes(clean)
    ? (clean as QuizCountryCode)
    : 'ES'
}

export function fillCountryOptions(locale: Locale, preserveValue = false): void {
  const select = byId<HTMLSelectElement>('quiz-country')
  if (!select) return
  const previous = preserveValue && select.value ? select.value : 'ES'
  const labels = QUIZ_MESSAGES[locale].leadForm.countries
  const options = QUIZ_COUNTRY_CODES.map((code) => {
    const option = document.createElement('option')
    option.value = code
    option.textContent = labels[code] ?? code
    return option
  })
  select.replaceChildren(...options)
  select.value = normalizeSelectableCountry(previous)
}

export function applyDetectedCountry(country: string, manualOverride: boolean): void {
  if (manualOverride) return
  const select = byId<HTMLSelectElement>('quiz-country')
  const prefix = byId<HTMLSelectElement>('quiz-phone-prefix')
  const selected = normalizeSelectableCountry(country)
  if (select) select.value = selected
  if (prefix) prefix.value = COUNTRY_TO_PREFIX[selected] ?? '+34'
}

export function readSelectedCountry(): string {
  return byId<HTMLSelectElement>('quiz-country')?.value || 'ES'
}

export function bindAndHydrateCountry(ctx: QuizContext): void {
  const select = byId<HTMLSelectElement>('quiz-country')
  const prefix = byId<HTMLSelectElement>('quiz-phone-prefix')
  select?.addEventListener('change', () => {
    ctx.state.countryManualOverride = true
  })
  prefix?.addEventListener('change', () => {
    if (ctx.state.countryManualOverride || !select) return
    const mapped = PREFIX_TO_COUNTRY[prefix.value]
    if (mapped) select.value = mapped
  })
  void fetchFunnelSiteConfig(ctx.configFetchImpl).then((cfg) => {
    ctx.state.country = cfg.country
    applyDetectedCountry(cfg.country, ctx.state.countryManualOverride)
    if (ctx.state.activeView === 'question') {
      renderCurrent(ctx)
    }
  })
}
