import type { ApiRequest } from '../httpTypes.js'

export const MAX_RANGE_DAYS = 62
const DAY_MS = 24 * 60 * 60 * 1000

export interface BookingRange {
  from: string
  to: string
  /** UTC millis of `from` 00:00, inclusive. */
  startMs: number
  /** UTC millis of `to` + 1 day 00:00, exclusive. */
  endMs: number
}

function queryParam(req: ApiRequest, name: string): string | null {
  const raw = req.query?.[name]
  const value = Array.isArray(raw) ? raw[0] : raw
  return typeof value === 'string' && value ? value : null
}

function parseIsoDate(value: string | null): Date | null {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null
  }
  const date = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(date.getTime())) {
    return null
  }
  return date.toISOString().slice(0, 10) === value ? date : null
}

function buildRange(from: string, to: string): BookingRange | null {
  const fromDate = parseIsoDate(from)
  const toDate = parseIsoDate(to)
  if (!fromDate || !toDate) {
    return null
  }
  const spanDays = Math.round((toDate.getTime() - fromDate.getTime()) / DAY_MS) + 1
  if (spanDays < 1 || spanDays > MAX_RANGE_DAYS) {
    return null
  }
  return { from, to, startMs: fromDate.getTime(), endMs: toDate.getTime() + DAY_MS }
}

/**
 * Validate `?from=&to=` as an inclusive UTC date range of at most 62 days
 * (AC-031-37): missing/invalid dates, from > to, or a longer span → null.
 */
export function readBookingRange(req: ApiRequest): BookingRange | null {
  const from = queryParam(req, 'from')
  const to = queryParam(req, 'to')
  if (!from || !to) {
    return null
  }
  return buildRange(from, to)
}
