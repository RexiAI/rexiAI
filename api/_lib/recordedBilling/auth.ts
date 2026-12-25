import { timingSafeEqual } from 'crypto'

import { isBillingEnabled } from '../../../src/domain/billing.js'
import type { ApiRequest, ApiResponse } from '../httpTypes.js'
import { requireMethod } from '../routeGuards.js'

const POST_ONLY = ['POST']

function equalsConstantTime(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  // timingSafeEqual throws on length mismatch, so the length is compared first.
  // Length is not secret; the byte content is what must not leak via timing.
  if (bufA.length !== bufB.length) return false
  return timingSafeEqual(bufA, bufB)
}

function getBearerToken(req: ApiRequest): string {
  const header = req.headers?.['authorization']
  if (typeof header !== 'string') return ''
  if (!header.startsWith('Bearer ')) return ''
  return header.slice('Bearer '.length)
}

// Fail closed: this endpoint captures money, so an unconfigured token means the
// endpoint is unavailable, never open. Runs before body parsing and before Stripe.
function isAuthorized(req: ApiRequest, res: ApiResponse): boolean {
  const expected = process.env['RECORDED_BILLING_TOKEN']
  if (!expected) {
    res
      .status(503)
      .json({ error: { code: 'NOT_CONFIGURED', message: 'Recorded billing is not configured' } })
    return false
  }
  if (!equalsConstantTime(getBearerToken(req), expected)) {
    res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Unauthorized' } })
    return false
  }
  return true
}

function isPostMethod(req: ApiRequest, res: ApiResponse): boolean {
  return requireMethod(req, res, POST_ONLY)
}

// Early exits: wrong method, bad auth, or billing disabled. Returns false when
// the response is already sent and the handler must stop. The billing
// kill-switch (BILLING_ENABLED=false) answers 200 "free" here so a disabled
// deployment never reaches Stripe — mirroring the flag the SPA reads from
// GET /api/config to drive the free-mode promo.
export function preflight(req: ApiRequest, res: ApiResponse): boolean {
  if (!isPostMethod(req, res)) return false
  if (!isAuthorized(req, res)) return false
  if (!isBillingEnabled()) {
    res.status(200).json({
      amountCents: 0,
      billableMinutes: 0,
      freeMinutes: 0,
      checkoutUrl: null,
      billingDisabled: true,
    })
    return false
  }
  return true
}
