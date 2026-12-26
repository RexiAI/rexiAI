// Single catch-all serverless function for every /api/admin/* route (spec 031
// Task 3). Vercel Hobby caps serverless functions per deployment; one entry
// dispatching to pure modules under api/_lib/admin/ keeps the budget at 12.
import { handleAds } from '../_lib/admin/ads.js'
import { handleBookings } from '../_lib/admin/bookings.js'
import { handleConfig } from '../_lib/admin/config.js'
import { errorResponse, noStore } from '../_lib/admin/envelope.js'
import { handleLogin } from '../_lib/admin/login.js'
import { handleLogout } from '../_lib/admin/logout.js'
import { handleSession } from '../_lib/admin/session.js'
import type { ApiRequest, ApiResponse } from '../_lib/httpTypes.js'

type AdminHandler = (req: ApiRequest, res: ApiResponse) => void | Promise<void>

const ROUTES: Record<string, AdminHandler> = {
  login: handleLogin,
  logout: handleLogout,
  session: handleSession,
  config: handleConfig,
  bookings: handleBookings,
}

function adminSegments(req: ApiRequest): string[] {
  const raw = req.query?.['route']
  if (Array.isArray(raw)) {
    return raw
  }
  if (typeof raw === 'string' && raw) {
    return raw.split('/').filter(Boolean)
  }
  return []
}

function lookupRoute(head: string | undefined): AdminHandler | undefined {
  if (!head) {
    return undefined
  }
  return ROUTES[head]
}

function notFound(res: ApiResponse): void {
  errorResponse(res, { status: 404, code: 'NOT_FOUND', message: 'Not found' })
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  noStore(res)
  const segments = adminSegments(req)
  const head = segments[0]
  const sub = segments[1]
  if (segments.length > 2) {
    notFound(res)
    return
  }
  if (head === 'ads') {
    await handleAds(req, res, { id: sub })
    return
  }
  const route = lookupRoute(head)
  if (!route) {
    notFound(res)
    return
  }
  if (sub !== undefined) {
    notFound(res)
    return
  }
  await route(req, res)
}
