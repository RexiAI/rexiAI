import { PRODUCT_TAX_CODE } from '../../../src/domain/pricing.js'
import { getStripe } from '../../../src/domain/stripeClient.js'
import { errorText } from '../errorText.js'
import type { ApiResponse } from '../httpTypes.js'

import type { ParsedRecordedBody } from './body.js'
import { STRIPE_MESSAGE } from './messages.js'

export function getFreeMinutes(freeAvailable: boolean): number {
  if (freeAvailable) return 60
  return 0
}

export function getBillableMinutes(actualMinutes: number, freeAvailable: boolean): number {
  const free = getFreeMinutes(freeAvailable)
  const diff = actualMinutes - free
  if (diff <= 0) return 0
  return diff
}

function buildRecordedLineItems(
  parsed: ParsedRecordedBody,
  amount: number,
  billableMinutes: number
) {
  return [
    {
      price_data: {
        currency: 'eur' as const,
        product_data: {
          name: `RexiAI recorded ${parsed.actualMinutes as number}min (${billableMinutes}min billable)`,
          tax_code: PRODUCT_TAX_CODE,
        },
        unit_amount: amount,
      },
      quantity: 1 as const,
    },
  ]
}

function buildRecordedMetadata(
  parsed: ParsedRecordedBody,
  billableMinutes: number,
  freeAvailable: boolean
) {
  return {
    email: parsed.email,
    bookingId: parsed.bookingId,
    actual_minutes: String(parsed.actualMinutes),
    billable_minutes: String(billableMinutes),
    free_hour_applied: String(freeAvailable),
    recorded_billing: '1',
  }
}

// RexiAI is live 1-1 coaching — categorically ineligible for Stripe Managed
// Payments (professional services / human intervention are excluded), so it
// must be disabled or session creation fails on a Managed-Payments account.
// EU VAT is handled by Stripe Tax instead (automatic_tax below), which
// requires a tax registration in the Stripe dashboard + collects the
// customer's billing address at Checkout. See docs/recording-pipeline.md.
// Stripe's SessionCreateParams is strict about the inline price_data
// literal; the object is assembled from typed helpers and passed straight
// to checkout.sessions.create().
function buildRecordedSessionParams(
  parsed: ParsedRecordedBody,
  amount: number,
  billableMinutes: number,
  freeAvailable: boolean,
  baseUrl: string
) {
  return {
    mode: 'payment' as const,
    managed_payments: { enabled: false },
    automatic_tax: { enabled: true },
    currency: 'eur' as const,
    line_items: buildRecordedLineItems(parsed, amount, billableMinutes),
    customer_email: parsed.email,
    metadata: buildRecordedMetadata(parsed, billableMinutes, freeAvailable),
    success_url: `${baseUrl}/booking/success`,
    cancel_url: `${baseUrl}/booking/cancel`,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } as any
}

export async function createRecordedCheckout(
  parsed: ParsedRecordedBody,
  amount: number,
  billableMinutes: number,
  freeAvailable: boolean,
  baseUrl: string,
  res: ApiResponse
): Promise<{ url: string; id: string } | null> {
  try {
    const stripe = getStripe()
    const params = buildRecordedSessionParams(
      parsed,
      amount,
      billableMinutes,
      freeAvailable,
      baseUrl
    )
    const session = await stripe.checkout.sessions.create(params)
    return session as unknown as { url: string; id: string }
  } catch (e) {
    console.error(`[recorded-billing] checkout creation failed: ${errorText(e)}`)
    res.status(500).json({ error: { code: 'STRIPE_ERROR', message: STRIPE_MESSAGE } })
    return null
  }
}
