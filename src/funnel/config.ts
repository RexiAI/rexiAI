import { toSafeHttpsUrl } from '../domain/quizValidation'

export const CORTE_ENCAJA = 40
export const SINGLE_RED_FLAG_CAP = 38
export const MULTI_RED_FLAG_CAP = 20
export const MULTI_ORANGE_FLAG_CAP = 38
export const ESPERA_INFORME_MS = 4500
export const ESPERA_CALENDARIO_MS = 12000

export const RESULT_STORAGE_KEY = 'diag_result'
export const APPOINTMENT_STORAGE_KEY = 'diag_cita'

export const WEBHOOK_URL = import.meta.env.VITE_QUIZ_WEBHOOK_URL?.trim() || '/api/quiz-submit'
export const WEBHOOK_URL_NOENCAJA =
  import.meta.env.VITE_QUIZ_NOENCAJA_WEBHOOK_URL?.trim() || '/api/quiz-noencaja'
export const CALENDAR_EMBED_URL =
  import.meta.env.VITE_CALENDAR_EMBED_URL?.trim() || 'https://cal.com/daniel-bueno-pacheco/30min'

const LOCAL_HOSTS = ['localhost', '127.0.0.1']

export function isLocalHost(hostname: string): boolean {
  return LOCAL_HOSTS.includes(hostname)
}

export interface CalendarUrlResolutionInput {
  readonly country?: string
  readonly calendarUrlsByCountry?: Readonly<Record<string, string>>
  readonly defaultUrl?: string | null
}

function countryUrlCandidate(input: CalendarUrlResolutionInput): string | undefined {
  const normalized = input.country?.trim().toUpperCase()
  if (!normalized || !input.calendarUrlsByCountry) return undefined
  return input.calendarUrlsByCountry[normalized]
}

export function resolveCalendarEmbedUrl(input: CalendarUrlResolutionInput): string {
  const fromCountry = toSafeHttpsUrl(countryUrlCandidate(input))
  if (fromCountry) return fromCountry
  const fromDefault = toSafeHttpsUrl(input.defaultUrl ?? undefined)
  return fromDefault ?? CALENDAR_EMBED_URL
}
