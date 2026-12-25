import {
  createCalendarEvent,
  findEventByBookingId,
  findOverlappingBookingId,
} from '../../../src/domain/calendar.js'
import type { Locale } from '../../../src/domain/locale.js'
import { getCalendarProvider } from '../../../src/domain/providers.js'
import { errorText } from '../errorText.js'
import type { ApiResponse } from '../httpTypes.js'

import { GCAL_MESSAGE } from './messages.js'

export async function checkAlreadyExists(
  bookingId: string,
  res: ApiResponse
): Promise<boolean | null> {
  try {
    return await findEventByBookingId(bookingId)
  } catch (e) {
    console.error(`[stripe-webhook] calendar lookup failed: ${errorText(e)}`)
    res.status(500).json({ error: { code: 'GCAL_ERROR', message: GCAL_MESSAGE } })
    return null
  }
}

function resolveCalendarTimezone(explicit?: string): string {
  if (explicit) return explicit
  const envTz = process.env['AVAILABILITY_TIMEZONE']
  if (envTz) return envTz
  const fallbackTz = process.env['TIMEZONE']
  if (fallbackTz) return fallbackTz
  return 'Europe/Madrid'
}

function normalizeBookingHours(hours: unknown): number {
  if (Number.isFinite(hours as number)) return hours as number
  return 1
}

export async function tryCreateEvent(
  data: {
    bookingId: string
    email: string
    date: string
    startTime: string
    hours: number
    joinUrl?: string | null
    timezone?: string
    locale?: Locale
    /** The token the client's confirmation email will carry (spec 007 Task 2). */
    rescheduleToken?: string | null
  },
  res: ApiResponse
): Promise<boolean> {
  try {
    const timezone = resolveCalendarTimezone(data.timezone)
    const hours = normalizeBookingHours(data.hours)
    const joinUrl = data.joinUrl ?? null
    await createCalendarEvent({
      provider: getCalendarProvider(),
      timezone,
      bookingId: data.bookingId,
      email: data.email,
      date: data.date,
      startTime: data.startTime,
      hours,
      joinUrl,
      ...(data.rescheduleToken ? { rescheduleToken: data.rescheduleToken } : {}),
      ...(data.locale ? { locale: data.locale } : {}),
    })
    return true
  } catch (e) {
    console.error(`[stripe-webhook] calendar event creation failed: ${errorText(e)}`)
    res.status(500).json({ error: { code: 'GCAL_ERROR', message: GCAL_MESSAGE } })
    return false
  }
}

/**
 * Authoritative-ish slot check at the point the calendar event is written.
 *
 * api/bookings.ts re-checks the slot just before creating the Stripe session,
 * but that is still check-then-act: two clients can both pass it. This probe
 * runs later, against the calendar that actually holds the bookings, and
 * catches the case where a DIFFERENT bookingId already occupies the range.
 *
 * BEST-EFFORT, NOT A GUARANTEE — documented in findOverlappingBookingId. Two
 * webhooks processed concurrently can still both read "clear". When it does
 * fire, the money is already captured, so the correct answer is 200 plus a
 * flag: Stripe must not retry, and the operator must be told to refund.
 * A probe failure is swallowed: it must never block a paid booking.
 */
export async function detectSlotConflict(d: {
  bookingId: string
  date: string
  startTime: string
  hours: number
}): Promise<string | null> {
  try {
    return await findOverlappingBookingId({
      bookingId: d.bookingId,
      date: d.date,
      startTime: d.startTime,
      hours: normalizeBookingHours(d.hours),
    })
  } catch {
    return null
  }
}
