// cal.diy (Cal.com fork) API v2 bookings client.
//
// Endpoint verified against cal.com/docs/api-reference/v2/bookings/get-all-bookings:
// GET {CALDIY_API_URL}/v2/bookings with Bearer auth, the cal-api-version
// header, and afterStart/beforeEnd UTC filters. The response is
// `{ status, data: [{ id, title, start, end, status, attendees: [...] }] }`.
// The upstream body is never forwarded to the browser (AC-031-38).
import type { BookingRange } from './bookingsRange.js'

const CALDIY_API_VERSION = '2026-05-01'
const CALDIY_REQUEST_TIMEOUT_MS = 5000
const PAGE_LIMIT = 100

export interface CalDiyConfig {
  baseUrl: string
  apiKey: string
}

export interface BookingItem {
  id: string
  title: string
  start: string
  end: string
  attendeeName: string
  attendeeEmail: string
  status: string
}

interface UpstreamAttendee {
  name?: unknown
  email?: unknown
}

interface UpstreamBooking {
  id?: unknown
  title?: unknown
  start?: unknown
  end?: unknown
  status?: unknown
  attendees?: UpstreamAttendee[]
}

export interface CalDiyRequest {
  config: CalDiyConfig
  range: BookingRange
  fetchImpl: typeof fetch
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function idText(value: unknown): string {
  if (typeof value === 'number' || typeof value === 'string') {
    return String(value)
  }
  return ''
}

function firstAttendee(raw: UpstreamBooking): UpstreamAttendee {
  if (Array.isArray(raw.attendees) && raw.attendees.length > 0) {
    return raw.attendees[0] as UpstreamAttendee
  }
  return {}
}

function mapBooking(raw: unknown): BookingItem | null {
  if (typeof raw !== 'object' || raw === null) {
    return null
  }
  const booking = raw as UpstreamBooking
  if (typeof booking.start !== 'string' || typeof booking.end !== 'string') {
    return null
  }
  const attendee = firstAttendee(booking)
  return {
    id: idText(booking.id),
    title: text(booking.title),
    start: booking.start,
    end: booking.end,
    attendeeName: text(attendee.name),
    attendeeEmail: text(attendee.email),
    status: text(booking.status),
  }
}

function extractData(body: unknown): unknown[] | null {
  if (typeof body !== 'object' || body === null) {
    return null
  }
  const data = (body as { data?: unknown }).data
  return Array.isArray(data) ? data : null
}

function mapAll(rows: unknown[]): BookingItem[] {
  const items: BookingItem[] = []
  for (const row of rows) {
    const item = mapBooking(row)
    if (item) {
      items.push(item)
    }
  }
  return items
}

function withinRange(item: BookingItem, range: BookingRange): boolean {
  const startMs = Date.parse(item.start)
  return startMs >= range.startMs && startMs < range.endMs
}

function sortByStart(items: BookingItem[]): BookingItem[] {
  return items.sort((a, b) => Date.parse(a.start) - Date.parse(b.start))
}

function bookingsUrl(config: CalDiyConfig, range: BookingRange): string {
  const base = config.baseUrl.replace(/\/+$/, '')
  const params = new URLSearchParams({
    afterStart: new Date(range.startMs).toISOString(),
    beforeEnd: new Date(range.endMs).toISOString(),
    sortStart: 'asc',
    limit: String(PAGE_LIMIT),
  })
  return `${base}/v2/bookings?${params.toString()}`
}

/** Returns the in-range bookings sorted by start, or null on any upstream fault. */
export async function fetchCalDiyBookings(input: CalDiyRequest): Promise<BookingItem[] | null> {
  try {
    const response = await input.fetchImpl(bookingsUrl(input.config, input.range), {
      headers: {
        Authorization: `Bearer ${input.config.apiKey}`,
        'cal-api-version': CALDIY_API_VERSION,
      },
      signal: AbortSignal.timeout(CALDIY_REQUEST_TIMEOUT_MS),
    })
    if (!response.ok) {
      return null
    }
    const rows = extractData((await response.json()) as unknown)
    if (rows === null) {
      return null
    }
    const mapped = mapAll(rows).filter((item) => withinRange(item, input.range))
    return sortByStart(mapped)
  } catch {
    return null
  }
}
