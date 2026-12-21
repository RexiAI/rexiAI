import { findReservation, type Reservation } from '../../../src/domain/bookingLookup.js'
import { isFreeHourAvailable } from '../../../src/domain/freeHour.js'
import { getRecordedMinutes } from '../../../src/domain/meetingDuration.js'
import { errorText } from '../errorText.js'
import type { ApiResponse } from '../httpTypes.js'

import type { ParsedRecordedBody } from './body.js'
import { STRIPE_MESSAGE } from './messages.js'

export async function getFreeHourAvailability(
  email: string,
  res: ApiResponse
): Promise<boolean | null> {
  try {
    return await isFreeHourAvailable(email)
  } catch (e) {
    console.error(`[recorded-billing] free-hour lookup failed: ${errorText(e)}`)
    res.status(500).json({ error: { code: 'STRIPE_ERROR', message: STRIPE_MESSAGE } })
    return null
  }
}

// GUARD (a): the caller supplies actualMinutes, so nothing but the reservation
// itself bounds what can be billed. A 1h booking must never turn into an 8h
// charge. 15 minutes of grace absorbs the legitimate overrun of a meeting that
// starts late or runs a little long.
const OVERRUN_GRACE_MINUTES = 15

// GUARD (b): advisory only. Graph disagreeing by more than this is worth a
// human look, never an automatic refusal — see src/domain/meetingDuration.ts.
const DURATION_MISMATCH_TOLERANCE_MINUTES = 10

function maxBillableMinutes(reservation: Reservation): number {
  return reservation.quotedHours * 60 + OVERRUN_GRACE_MINUTES
}

/** The reservation this charge is bounded by, or null when the response is already sent. */
export async function resolveReservation(
  parsed: ParsedRecordedBody,
  res: ApiResponse
): Promise<Reservation | null> {
  const reservation = await findReservation(parsed.bookingId)
  if (!reservation) {
    // Never bill an unknown booking: a Stripe outage lands here too, and
    // refusing is the safe direction for a money-moving endpoint.
    res.status(404).json({ error: { code: 'BOOKING_NOT_FOUND', message: 'Unknown bookingId' } })
    return null
  }
  if ((parsed.actualMinutes as number) > maxBillableMinutes(reservation)) {
    res.status(409).json({
      error: {
        code: 'MINUTES_EXCEED_BOOKING',
        message: `actualMinutes exceeds the booked ${reservation.quotedHours}h plus ${OVERRUN_GRACE_MINUTES}min grace`,
      },
    })
    return null
  }
  return reservation
}

export type DurationMismatch = { submitted: number; observed: number }

function isMismatch(submitted: number, observed: number): boolean {
  return Math.abs(submitted - observed) > DURATION_MISMATCH_TOLERANCE_MINUTES
}

/** Advisory Graph cross-check. A null observation is a no-op by design. */
export async function checkObservedDuration(
  reservation: Reservation,
  submitted: number
): Promise<DurationMismatch | null> {
  if (!reservation.joinUrl) return null
  const observed = await getRecordedMinutes(reservation.joinUrl)
  if (observed === null || !isMismatch(submitted, observed)) return null
  // eslint-disable-next-line no-console
  console.warn(`[recorded-billing] duration mismatch: submitted=${submitted} observed=${observed}`)
  return { submitted, observed }
}
