import type { StoredQuizResult } from './quizStorage.js'

function buildNotesSummary(result: StoredQuizResult): string {
  const parts: string[] = []
  const empresa = result.contact?.empresa?.trim()
  if (empresa) {
    parts.push(`Empresa: ${empresa}`)
  }
  parts.push(`Diagnóstico RexiAI: ${result.score}/100`)
  return parts.join(' | ')
}

function setIfPresent(params: URLSearchParams, key: string, value: string | undefined): void {
  const trimmed = value?.trim()
  if (trimmed && !params.has(key)) {
    params.set(key, trimmed)
  }
}

/**
 * Appends Cal.com booking-form prefill query parameters (name, email, phone,
 * notes) derived from the completed quiz result so the attendee does not have
 * to re-enter contact details they already provided.
 */
export function buildPrefilledCalendarUrl(baseUrl: string, result: StoredQuizResult): string {
  let parsed: URL
  try {
    parsed = new URL(baseUrl)
  } catch {
    return baseUrl
  }
  setIfPresent(parsed.searchParams, 'name', result.contact?.nombre)
  setIfPresent(parsed.searchParams, 'email', result.contact?.email)
  setIfPresent(parsed.searchParams, 'phone', result.contact?.telefono)
  setIfPresent(parsed.searchParams, 'notes', buildNotesSummary(result))
  return parsed.toString()
}
