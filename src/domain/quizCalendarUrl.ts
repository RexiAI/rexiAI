import type { StoredQuizResult } from './quizStorage.js'

function setIfPresent(params: URLSearchParams, key: string, value: string | undefined): void {
  const trimmed = value?.trim()
  if (trimmed && !params.has(key)) {
    params.set(key, trimmed)
  }
}

/**
 * Appends Cal.com booking-form prefill query parameters (name, email,
 * attendeePhoneNumber) derived from the completed quiz result so the attendee
 * does not have to re-enter contact details they already provided.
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
  const phone = result.contact?.telefono?.replace(/\s+/g, '')
  setIfPresent(parsed.searchParams, 'attendeePhoneNumber', phone)
  return parsed.toString()
}
