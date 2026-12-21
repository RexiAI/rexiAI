import type Stripe from 'stripe'

import { getStripe } from '../../../src/domain/stripeClient.js'
import { errorText } from '../errorText.js'
import type { ApiRequest, ApiResponse } from '../httpTypes.js'
import { requireMethod } from '../routeGuards.js'

import { SIGNATURE_MESSAGE } from './messages.js'

const POST_ONLY = ['POST']

function getSignature(req: ApiRequest): string | undefined {
  return req.headers?.['stripe-signature'] as string | undefined
}

function getWebhookSecret(): string | undefined {
  return process.env['STRIPE_WEBHOOK_SECRET']
}

function validateSignature(
  sig: string | undefined,
  secret: string | undefined,
  res: ApiResponse
): boolean {
  if (!secret?.trim()) {
    res.status(503).json({
      error: { code: 'NOT_CONFIGURED', message: 'Webhook is not configured' },
    })
    return false
  }
  if (!sig) {
    res.status(400).json({ error: { code: 'INVALID_SIGNATURE', message: SIGNATURE_MESSAGE } })
    return false
  }
  return true
}

function buildPayload(req: ApiRequest): string {
  const rawBody = req.bodyRaw ?? req.body ?? ''
  if (typeof rawBody === 'string') return rawBody
  return JSON.stringify(rawBody)
}

function constructStripeEvent(payload: string, sig: string, secret: string): Stripe.Event {
  const stripe = getStripe()
  return stripe.webhooks.constructEvent(payload, sig, secret)
}

export function getVerifiedEvent(req: ApiRequest, res: ApiResponse): Stripe.Event | null {
  if (!requireMethod(req, res, POST_ONLY)) return null
  const sig = getSignature(req)
  const secret = getWebhookSecret()
  if (!validateSignature(sig, secret, res)) return null
  try {
    const payload = buildPayload(req)
    return constructStripeEvent(payload, sig!, secret!)
  } catch (e) {
    console.error(`[stripe-webhook] signature verification failed: ${errorText(e)}`)
    res.status(400).json({ error: { code: 'INVALID_SIGNATURE', message: SIGNATURE_MESSAGE } })
    return null
  }
}
