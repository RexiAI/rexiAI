import type { AdNote, AdNoteFields } from '../../../src/domain/adTypes.js'
import type { ApiRequest, ApiResponse } from '../httpTypes.js'
import { requireMethod } from '../routeGuards.js'

import { dbError, routeAds } from './adsActions.js'
import { createNeonAdsStore, type AdsStore } from './adsStore.js'
import { envValue } from './env.js'
import { errorResponse, noStore } from './envelope.js'
import { isSameOrigin } from './origin.js'
import { requireAdminSession } from './sessionAuth.js'

const ALLOWED_METHODS = ['GET', 'POST', 'PUT', 'DELETE']

export interface AdsDeps {
  store?: AdsStore
  id?: string
}

function resolveAdsStore(deps: AdsDeps): AdsStore | null {
  if (deps.store) {
    return deps.store
  }
  const url = envValue('DATABASE_URL')
  return url ? createNeonAdsStore(url) : null
}

function checkGuards(req: ApiRequest, res: ApiResponse): boolean {
  if (!requireMethod(req, res, ALLOWED_METHODS) || !requireAdminSession(req, res)) {
    return false
  }
  if (req.method !== 'GET' && !isSameOrigin(req)) {
    errorResponse(res, { status: 403, code: 'FORBIDDEN', message: 'Cross-origin request rejected' })
    return false
  }
  return true
}

/**
 * /api/admin/ads and /api/admin/ads/:id (Task 11).
 * Cookie auth on every method; POST/PUT/DELETE require same-origin; DB unset
 * or unreachable fails closed with 503 ADMIN_DB_NOT_CONFIGURED.
 */
export async function handleAds(
  req: ApiRequest,
  res: ApiResponse,
  deps: AdsDeps = {}
): Promise<void> {
  noStore(res)
  if (!checkGuards(req, res)) {
    return
  }
  const store = resolveAdsStore(deps)
  if (!store) {
    dbError(res)
    return
  }
  await routeAds({ req, res, store, id: deps.id })
}

export type { AdNote, AdNoteFields }
