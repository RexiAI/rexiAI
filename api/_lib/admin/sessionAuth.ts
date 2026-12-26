import { verifySession } from '../../../src/domain/adminSession.js'
import type { ApiRequest, ApiResponse } from '../httpTypes.js'

import { readCookie, SESSION_COOKIE_NAME } from './cookie.js'
import { envValue } from './env.js'
import { errorResponse, noStore } from './envelope.js'

export interface AdminSession {
  username: string
}

/** Validate the `admin_session` cookie; null for missing/invalid/expired. */
export function readAdminSession(req: ApiRequest, now = Date.now()): AdminSession | null {
  const secret = envValue('ADMIN_SESSION_SECRET')
  if (!secret) {
    return null
  }
  const token = readCookie(req, SESSION_COOKIE_NAME)
  if (!token) {
    return null
  }
  const result = verifySession(token, secret, now)
  return result.ok ? { username: result.username } : null
}

/**
 * Guard for authenticated admin endpoints: writes the 401 itself and returns
 * null so the caller can `if (!session) return`.
 */
export function requireAdminSession(req: ApiRequest, res: ApiResponse): AdminSession | null {
  noStore(res)
  const session = readAdminSession(req)
  if (!session) {
    errorResponse(res, { status: 401, code: 'UNAUTHORIZED', message: 'Unauthorized' })
    return null
  }
  return session
}
