import type { ApiRequest, ApiResponse } from '../httpTypes.js'
import { requireMethod } from '../routeGuards.js'

import { readBookingRange, type BookingRange } from './bookingsRange.js'
import { fetchCalDiyBookings, type CalDiyConfig } from './caldiyClient.js'
import { envValue } from './env.js'
import { errorResponse, noStore } from './envelope.js'
import { requireAdminSession } from './sessionAuth.js'

const GET_ONLY = ['GET']

export interface BookingsDeps {
  fetchImpl?: typeof fetch
}

export function readCaldiyConfig(): CalDiyConfig | null {
  const baseUrl = envValue('CALDIY_API_URL')
  const apiKey = envValue('CALDIY_API_KEY')
  if (!baseUrl || !apiKey) {
    return null
  }
  return { baseUrl, apiKey }
}

interface BookingsFetchParams {
  range: BookingRange
  config: CalDiyConfig
  deps: BookingsDeps
}

async function respondWithBookings(res: ApiResponse, params: BookingsFetchParams): Promise<void> {
  const items = await fetchCalDiyBookings({
    config: params.config,
    range: params.range,
    fetchImpl: params.deps.fetchImpl ?? fetch,
  })
  if (!items) {
    errorResponse(res, {
      status: 502,
      code: 'CALENDAR_UPSTREAM_ERROR',
      message: 'Calendar is temporarily unavailable',
    })
    return
  }
  res.status(200).json(items)
}

/** GET /api/admin/bookings?from=&to= — authenticated cal.diy proxy (Task 7a). */
export async function handleBookings(
  req: ApiRequest,
  res: ApiResponse,
  deps: BookingsDeps = {}
): Promise<void> {
  noStore(res)
  if (!requireMethod(req, res, GET_ONLY)) {
    return
  }
  if (!requireAdminSession(req, res)) {
    return
  }
  await respondAuthorized(req, res, deps)
}

async function respondAuthorized(
  req: ApiRequest,
  res: ApiResponse,
  deps: BookingsDeps
): Promise<void> {
  const config = readCaldiyConfig()
  if (!config) {
    errorResponse(res, {
      status: 503,
      code: 'ADMIN_CALENDAR_NOT_CONFIGURED',
      message: 'Admin calendar is not configured',
    })
    return
  }
  const range = readBookingRange(req)
  if (!range) {
    errorResponse(res, { status: 400, code: 'INVALID_RANGE', message: 'Invalid date range' })
    return
  }
  await respondWithBookings(res, { range, config, deps })
}
