import type { ApiRequest, ApiResponse } from '../httpTypes.js'
import { requireMethod } from '../routeGuards.js'

import { noStore } from './envelope.js'
import { requireAdminSession } from './sessionAuth.js'

const GET_ONLY = ['GET']

/** GET /api/admin/session — 200 {username} for a valid cookie, else 401. */
export function handleSession(req: ApiRequest, res: ApiResponse): void {
  noStore(res)
  if (!requireMethod(req, res, GET_ONLY)) {
    return
  }
  const session = requireAdminSession(req, res)
  if (!session) {
    return
  }
  res.status(200).json({ username: session.username })
}
