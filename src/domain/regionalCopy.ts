export type RegionalLocale = 'es' | 'en'

const AMERICAS_COUNTRIES = new Set(['MX', 'US'])

const AMERICAS_HERO_EYEBROW: Readonly<Record<RegionalLocale, string>> = {
  es: 'Prevención de fuga de datos (DLP) y automatización segura · Pymes B2B',
  en: 'Data loss prevention (DLP) and secure automation · B2B SMEs',
}

const AMERICAS_NORMATIVA_OPTION: Readonly<Record<RegionalLocale, string>> = {
  es: 'Presión normativa o de clientes (ISO 27001, SOC 2, privacidad de datos, auditorías o cuestionarios)',
  en: 'Regulatory or client pressure (ISO 27001, SOC 2, data privacy, audits, or questionnaires)',
}

export function isAmericasCountry(country?: string): boolean {
  const normalized = country?.trim().toUpperCase() ?? ''
  return AMERICAS_COUNTRIES.has(normalized)
}

export function resolveHeroEyebrow(
  locale: RegionalLocale,
  country: string | undefined,
  defaultEyebrow: string
): string {
  return isAmericasCountry(country) ? AMERICAS_HERO_EYEBROW[locale] : defaultEyebrow
}

export interface QuizOptionLabelInput {
  readonly locale: RegionalLocale
  readonly questionId: string
  readonly optionValue: string
  readonly country?: string
  readonly defaultLabel: string
}

export function resolveQuizOptionLabel(input: QuizOptionLabelInput): string {
  const isRegulatoryOption =
    input.questionId === 'normativa_brechas' && input.optionValue === 'exigencia_normativa'
  if (isRegulatoryOption && isAmericasCountry(input.country)) {
    return AMERICAS_NORMATIVA_OPTION[input.locale]
  }
  return input.defaultLabel
}
