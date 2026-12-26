import type { ApiRequest, ApiResponse } from '../httpTypes.js'
import { requireMethod } from '../routeGuards.js'

import { clearedSessionCookie } from './cookie.js'
import { errorResponse, noContent, noStore, setResponseHeader } from './envelope.js'
import { isSameOrigin } from './origin.js'

const POST_ONLY = ['POST']

/** POST /api/admin/logout — POST only, same-origin, clears the session cookie. */
export function handleLogout(req: ApiRequest, res: ApiResponse): void {
  noStore(res)
  if (!requireMethod(req, res, POST_ONLY)) {
    return
  }
  if (!isSameOrigin(req)) {
    errorResponse(res, { status: 403, code: 'FORBIDDEN', message: 'Cross-origin request rejected' })
    return
  }
  setResponseHeader(res, 'Set-Cookie', clearedSessionCookie())
  noContent(res)
}
