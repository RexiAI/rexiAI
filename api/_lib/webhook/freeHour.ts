import { markFreeHourUsed } from '../../../src/domain/freeHour.js'
import { errorText } from '../errorText.js'
import type { ApiResponse } from '../httpTypes.js'

import { STRIPE_MESSAGE } from './messages.js'

type MarkFreeOutcome = { ok: boolean; burned: boolean }

export async function tryMarkFree(email: string, res: ApiResponse): Promise<MarkFreeOutcome> {
  try {
    const result = await markFreeHourUsed(email)
    // `burned: false` means another request consumed the free hour first.
    return { ok: true, burned: result?.burned ?? true }
  } catch (e) {
    console.error(`[stripe-webhook] free-hour mark failed: ${errorText(e)}`)
    res.status(500).json({ error: { code: 'STRIPE_ERROR', message: STRIPE_MESSAGE } })
    return { ok: false, burned: false }
  }
}

// A checkout session priced with the free hour whose burn was lost to another
// request: the client was charged the discounted amount but the discount was
// already spent. Stripe must not retry (the charge is final), so answer 200 and
// flag it instead.
// TODO(follow-up): surface freeHourConflict in the operator notification body;
// sendOperatorEmail lives in src/domain/email.ts, outside this change's scope.
export function conflictBody(freeHourApplied: boolean, burned: boolean): Record<string, unknown> {
  if (freeHourApplied && !burned) return { received: true, freeHourConflict: true }
  return { received: true }
}

export function bookingBody(
  freeHourApplied: boolean,
  burned: boolean,
  slotConflictWith: string | null
): Record<string, unknown> {
  const base = conflictBody(freeHourApplied, burned)
  if (slotConflictWith) return { ...base, slotConflict: true }
  return base
}
