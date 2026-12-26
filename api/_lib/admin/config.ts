import type { ApiRequest, ApiResponse } from '../httpTypes.js'
import { requireMethod } from '../routeGuards.js'

import { readCalendarUrl } from './calendarConfig.js'
import { errorResponse, noStore } from './envelope.js'
import { requireAdminSession } from './sessionAuth.js'

const GET_ONLY = ['GET']

/** GET /api/admin/config — auth required, returns the https calendar URL. */
export function handleConfig(req: ApiRequest, res: ApiResponse): void {
  noStore(res)
  if (!requireMethod(req, res, GET_ONLY)) {
    return
  }
  const session = requireAdminSession(req, res)
  if (!session) {
    return
  }
  const calendarUrl = readCalendarUrl()
  if (!calendarUrl) {
    errorResponse(res, {
      status: 503,
      code: 'ADMIN_CALENDAR_NOT_CONFIGURED',
      message: 'Admin calendar is not configured',
    })
    return
  }
  res.status(200).json({ calendarUrl })
}
