import type Stripe from 'stripe'

import { normalizeLocale, type Locale } from '../../../src/domain/locale.js'
import type { ApiResponse } from '../httpTypes.js'

function metaValue(meta: Record<string, string>, key: string, fallback: string): string {
  const v = meta[key]
  if (v !== undefined) return v
  return fallback
}

function getMetadata(session: Stripe.Checkout.Session): Record<string, string> {
  if (session.metadata) return session.metadata as Record<string, string>
  return {}
}

function getCustomerEmail(session: Stripe.Checkout.Session): string {
  const e = session.customer_email
  if (e) return e
  return ''
}

function getAmountTotal(session: Stripe.Checkout.Session): number {
  const a = (session as unknown as { amount_total?: number }).amount_total
  if (a !== undefined) return a
  return 0
}

/**
 * One code, one message, one 400: every "the checkout metadata is incomplete"
 * case is the same response, so it is written once. Returning null lets callers
 * `return rejectMissingMetadata(res)` from a nullable builder unchanged.
 */
function rejectMissingMetadata(res: ApiResponse): null {
  res.status(400).json({ error: { code: 'INVALID_METADATA', message: 'Missing booking metadata' } })
  return null
}

type BookingBase = {
  bookingId: string
  email: string
  name: string
  date: string
  startTime: string
  hours: number
  amountTotal: number
  joinUrl: string | null
  actualMinutes: number
  freeHourApplied: boolean
  locale: Locale
}

export type BookingData =
  (BookingBase & { recordedBilling: true }) | (BookingBase & { recordedBilling: false })

// name: absent for a legacy booking or a recorded-billing session; '' keeps the
// operator email's Nombre line out without any null handling downstream.
// locale: captured at booking time (checkout metadata), never re-derived here, so
// the notice cannot flip language between booking and confirmation.
function getRawBookingFields(session: Stripe.Checkout.Session) {
  const metadata = getMetadata(session)
  const joinUrlRaw = metaValue(metadata, 'join_url', '')
  return {
    bookingId: session.id,
    metadata,
    email: metaValue(metadata, 'email', getCustomerEmail(session)),
    name: metaValue(metadata, 'name', ''),
    date: metaValue(metadata, 'date', ''),
    startTime: metaValue(metadata, 'start_time', ''),
    hours: parseInt(metaValue(metadata, 'hours', '1'), 10),
    amountTotal: getAmountTotal(session),
    joinUrl: joinUrlRaw ? joinUrlRaw : null,
    recordedBilling: metadata['recorded_billing'] === '1',
    actualMinutes: parseInt(getActualMinutesRaw(metadata), 10),
    freeHourApplied: metadata['free_hour_applied'] === 'true',
    locale: normalizeLocale(metadata['locale']),
  }
}

function getActualMinutesRaw(metadata: Record<string, string>): string {
  const v = metadata['actual_minutes']
  if (v) return v
  return '0'
}

function resolveOrigBookingId(metadata: Record<string, string>, fallback: string): string {
  const v = metadata['bookingId']
  if (v) return v
  return fallback
}

function buildRecordedBillingData(raw: RawBookingFields, res: ApiResponse): BookingData | null {
  const origBookingId = resolveOrigBookingId(raw.metadata, raw.bookingId)
  if (!raw.email || !origBookingId) return rejectMissingMetadata(res)
  return {
    bookingId: origBookingId,
    email: raw.email,
    name: raw.name,
    date: raw.date,
    startTime: raw.startTime,
    hours: raw.hours,
    amountTotal: raw.amountTotal,
    joinUrl: raw.joinUrl,
    recordedBilling: true,
    actualMinutes: raw.actualMinutes,
    freeHourApplied: raw.freeHourApplied,
    locale: raw.locale,
  }
}

function buildStandardBookingData(raw: RawBookingFields, res: ApiResponse): BookingData | null {
  if (!raw.email || !raw.date || !raw.startTime) return rejectMissingMetadata(res)
  return {
    bookingId: raw.bookingId,
    email: raw.email,
    name: raw.name,
    date: raw.date,
    startTime: raw.startTime,
    hours: raw.hours,
    amountTotal: raw.amountTotal,
    joinUrl: raw.joinUrl,
    recordedBilling: false,
    actualMinutes: 0,
    freeHourApplied: raw.freeHourApplied,
    locale: raw.locale,
  }
}

export function extractBookingData(
  session: Stripe.Checkout.Session,
  res: ApiResponse
): BookingData | null {
  const raw = getRawBookingFields(session)
  if (raw.recordedBilling) return buildRecordedBillingData(raw, res)
  return buildStandardBookingData(raw, res)
}

type RawBookingFields = ReturnType<typeof getRawBookingFields>
