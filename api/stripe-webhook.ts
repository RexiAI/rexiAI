import type Stripe from 'stripe'

import { markProcessed, wasProcessed } from '../src/domain/webhookDedup.js'

import { errorText } from './_lib/errorText.js'
import type { ApiRequest, ApiResponse } from './_lib/httpTypes.js'
import { extractBookingData } from './_lib/webhook/bookingData.js'
import { dispatchSession } from './_lib/webhook/bookingFlow.js'
import { STRIPE_MESSAGE } from './_lib/webhook/messages.js'
import { getVerifiedEvent } from './_lib/webhook/signature.js'
import { processedEventIds } from './_lib/webhook/state.js'

export { _resetEmailSent } from './_lib/webhook/state.js'

/** Records the status the handler answered with, and forwards it unchanged. */
function statusRecorder(res: ApiResponse): { res: ApiResponse; code: () => number } {
  let code = 0
  const proxy = {
    status(c: number) {
      code = c
      res.status(c)
      return proxy
    },
    json(body: unknown) {
      res.json(body)
      return proxy
    },
  }
  return { res: proxy, code: () => code }
}

async function isDuplicateEvent(
  email: string,
  eventId: string,
  res: ApiResponse
): Promise<boolean | null> {
  if (processedEventIds.has(eventId)) return true
  try {
    return await wasProcessed(email, eventId)
  } catch (e) {
    // Fail safe: never assume "already processed" on a lookup outage. A 5xx
    // makes Stripe retry, which is preferable to dropping a paid booking.
    console.error(`[stripe-webhook] dedup lookup failed: ${errorText(e)}`)
    res.status(500).json({ error: { code: 'STRIPE_ERROR', message: STRIPE_MESSAGE } })
    return null
  }
}

async function recordProcessed(email: string, eventId: string): Promise<void> {
  processedEventIds.add(eventId)
  try {
    await markProcessed(email, eventId)
  } catch {
    // The response has already been sent and the side effects already happened;
    // a failed marker only risks a duplicate on a later retry, which the
    // per-booking guards still narrow.
  }
}

async function handleCheckoutSession(
  session: Stripe.Checkout.Session,
  res: ApiResponse,
  eventId: string
): Promise<void> {
  const data = extractBookingData(session, res)
  if (!data) return
  const duplicate = await isDuplicateEvent(data.email, eventId, res)
  if (duplicate === null) return
  if (duplicate) {
    res.status(200).json({ received: true, deduped: true })
    return
  }
  const tracked = statusRecorder(res)
  await dispatchSession(data, session, tracked.res)
  if (tracked.code() === 200) await recordProcessed(data.email, eventId)
}

function isRelevantCheckoutEvent(event: Stripe.Event, res: ApiResponse): boolean {
  if (event.type !== 'checkout.session.completed') {
    res.status(200).json({ received: true })
    return false
  }
  return true
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const event = getVerifiedEvent(req, res)
  if (!event) return
  if (!isRelevantCheckoutEvent(event, res)) return
  const session = event.data.object as Stripe.Checkout.Session
  await handleCheckoutSession(session, res, event.id)
}
