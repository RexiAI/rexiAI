import type Stripe from 'stripe'

import { generateRescheduleToken } from '../../../src/domain/rescheduleToken.js'
import type { ApiResponse } from '../httpTypes.js'

import type { BookingData } from './bookingData.js'
import { checkAlreadyExists, detectSlotConflict, tryCreateEvent } from './calendarOps.js'
import { trySendClientEmail, trySendEmail } from './emails.js'
import { bookingBody, conflictBody, tryMarkFree } from './freeHour.js'
import { emailSentForBooking } from './state.js'

async function handleExistingBooking(data: BookingData, res: ApiResponse): Promise<boolean> {
  const d = data!
  if (emailSentForBooking.has(d.bookingId)) {
    res.status(200).json({ received: true, deduped: true })
    return true
  }
  if (await trySendEmail({ ...d, clientName: d.name }, res)) {
    res.status(200).json({ received: true, dedupedEmailSent: true })
  }
  return true
}

async function handleRecordedBilling(
  data: { bookingId: string; email: string; amountTotal: number; freeHourApplied: boolean },
  res: ApiResponse
): Promise<boolean> {
  // markFreeHourUsed is itself a compare-and-set, so no separate availability
  // probe is needed: it burns only when nobody else already did.
  let burned = true
  try {
    const mark = await tryMarkFree(data.email, res)
    if (!mark.ok) return true
    burned = mark.burned
  } catch {
    // if lookup fails, don't block webhook
  }
  // Email for recorded billing (hours not relevant, use actualMinutes as hours for email body approximation)
  if (
    !(await trySendEmail(
      {
        email: data.email,
        date: '',
        startTime: '',
        hours: 0,
        amountTotal: data.amountTotal,
        bookingId: data.bookingId + '_recorded',
        // Recorded-billing sessions are the actual post-meeting charge, even
        // when the pro-rata total happens to land on zero.
        kind: 'charge' as const,
      },
      res
    ))
  )
    return true
  res.status(200).json({ ...conflictBody(data.freeHourApplied, burned), recordedBilling: true })
  return true
}

async function handleNewBooking(data: BookingData, res: ApiResponse): Promise<boolean> {
  const d = data!
  if (d.recordedBilling) {
    return handleRecordedBilling(d, res)
  }
  const mark = await tryMarkFree(d.email, res)
  if (!mark.ok) return true
  const slotConflictWith = await detectSlotConflict(d)
  // One token per booking: the SAME value is written to the event and sent in the
  // confirmation, so the link the client taps resolves (spec 007 Task 7).
  const rescheduleToken = generateRescheduleToken()
  if (!(await tryCreateEvent({ ...d, rescheduleToken }, res))) return true
  if (!(await trySendEmail({ ...d, clientName: d.name, slotConflictWith }, res))) return true
  await trySendClientEmail({ ...d, rescheduleToken })
  res.status(200).json(bookingBody(d.freeHourApplied, mark.burned, slotConflictWith))
  return true
}

function getRecordedDedupKey(data: BookingData, session: Stripe.Checkout.Session): string {
  return `${data.bookingId}_recorded_${(session as unknown as { id: string }).id}`
}

async function handleRecordedSession(
  data: BookingData,
  session: Stripe.Checkout.Session,
  res: ApiResponse
): Promise<void> {
  const dedupKey = getRecordedDedupKey(data, session)
  if (emailSentForBooking.has(dedupKey)) {
    res.status(200).json({ received: true, deduped: true })
    return
  }
  await handleNewBooking(data, res)
  emailSentForBooking.add(dedupKey)
}

async function handleStandardSession(data: BookingData, res: ApiResponse): Promise<void> {
  const alreadyExists = await checkAlreadyExists(data.bookingId, res)
  if (alreadyExists === null) return
  if (alreadyExists) {
    await handleExistingBooking(data, res)
    return
  }
  await handleNewBooking(data, res)
}

export async function dispatchSession(
  data: BookingData,
  session: Stripe.Checkout.Session,
  res: ApiResponse
): Promise<void> {
  if (data.recordedBilling) {
    await handleRecordedSession(data, session, res)
    return
  }
  await handleStandardSession(data, res)
}
