import { recordedBillingCents } from '../../src/domain/pricing.js'
import type { ApiRequest, ApiResponse } from '../_lib/httpTypes.js'
import { preflight } from '../_lib/recordedBilling/auth.js'
import {
  parseRecordedBillingBody,
  validateRecordedBillingBody,
} from '../_lib/recordedBilling/body.js'
import {
  checkObservedDuration,
  getFreeHourAvailability,
  resolveReservation,
} from '../_lib/recordedBilling/guards.js'
import { handleCheckoutResult } from '../_lib/recordedBilling/responses.js'

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (!preflight(req, res)) return
  const parsed = parseRecordedBillingBody(req.body)
  if (!validateRecordedBillingBody(parsed, res)) return
  const reservation = await resolveReservation(parsed, res)
  if (!reservation) return
  const mismatch = await checkObservedDuration(reservation, parsed.actualMinutes as number)
  const freeAvailable = await getFreeHourAvailability(parsed.email, res)
  if (freeAvailable === null) return
  const amount = recordedBillingCents(parsed.actualMinutes as number, freeAvailable)
  await handleCheckoutResult(parsed, amount, freeAvailable, { req, res, mismatch })
}
