import { envValue } from './env.js'

/** ADMIN_CALENDAR_URL must be an absolute https: URL; anything else is unset. */
export function readCalendarUrl(): string | null {
  const raw = envValue('ADMIN_CALENDAR_URL')
  if (!raw) {
    return null
  }
  try {
    const url = new URL(raw)
    return url.protocol === 'https:' ? raw : null
  } catch {
    return null
  }
}
