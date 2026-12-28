import { safeEqualStrings } from '../../../src/domain/safeEqual.js'
import { envValue } from '../admin/env.js'
import type { ApiRequest, ApiResponse } from '../httpTypes.js'
import { requireMethod } from '../routeGuards.js'

import { headerValue, sendError } from './http.js'

const GET_ONLY = ['GET']

/**
 * External scheduler guard (Vercel Cron Hobby cannot run subdaily): GET only, fail closed when CRON_SECRET is unset, and
 * constant-time comparison of `Authorization: Bearer <CRON_SECRET>`.
 */
export function authorizeCron(req: ApiRequest, res: ApiResponse): boolean {
  if (!requireMethod(req, res, GET_ONLY)) return false
  const secret = envValue('CRON_SECRET')
  if (!secret) {
    sendError({ res, status: 503, code: 'CRON_NOT_CONFIGURED', message: 'Cron is not configured' })
    return false
  }
  const provided = headerValue(req, 'authorization')
  if (!provided || !safeEqualStrings(provided, `Bearer ${secret}`)) {
    sendError({ res, status: 401, code: 'UNAUTHORIZED', message: 'Unauthorized' })
    return false
  }
  return true
}
