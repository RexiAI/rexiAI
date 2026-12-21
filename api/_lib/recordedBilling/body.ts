import { validateActualMinutes } from '../../../src/domain/pricing.js'
import { isValidEmail } from '../../../src/domain/validation.js'
import type { ApiResponse } from '../httpTypes.js'

export type ParsedRecordedBody = { bookingId: string; email: string; actualMinutes: unknown }

export function parseRecordedBillingBody(body: unknown): ParsedRecordedBody {
  const b = (body ?? {}) as Record<string, unknown>
  const bookingId = typeof b.bookingId === 'string' ? b.bookingId.trim() : ''
  const email = typeof b.email === 'string' ? b.email.trim() : ''
  return { bookingId, email, actualMinutes: b.actualMinutes }
}

export function validateRecordedBillingBody(parsed: ParsedRecordedBody, res: ApiResponse): boolean {
  if (!parsed.bookingId) {
    res
      .status(400)
      .json({ error: { code: 'INVALID_BOOKING_ID', message: 'bookingId is required' } })
    return false
  }
  if (!isValidEmail(parsed.email)) {
    res.status(400).json({ error: { code: 'INVALID_EMAIL', message: 'Invalid email' } })
    return false
  }
  const minutesErr = validateActualMinutes(parsed.actualMinutes)
  if (minutesErr) {
    res.status(400).json({ error: { code: 'INVALID_DURATION', message: minutesErr } })
    return false
  }
  return true
}
