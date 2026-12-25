import { sendPaymentLinkEmail } from '../../../src/domain/email.js'
import { errorText } from '../errorText.js'
import type { ApiRequest, ApiResponse } from '../httpTypes.js'

import type { ParsedRecordedBody } from './body.js'
import type { DurationMismatch } from './guards.js'
import { createRecordedCheckout, getBillableMinutes, getFreeMinutes } from './session.js'

function getBaseUrl(req: ApiRequest): string {
  const host = req.headers?.host
  const h = host ? host : 'example.com'
  const protocol = req.headers?.['x-forwarded-proto']
  const p = protocol ? protocol : 'https'
  return `${p}://${h}`
}

function withMismatch(body: Record<string, unknown>, mismatch: DurationMismatch | null) {
  if (!mismatch) return body
  return { ...body, durationMismatch: mismatch }
}

function sendFreeCheckoutResponse(
  freeAvailable: boolean,
  mismatch: DurationMismatch | null,
  res: ApiResponse
): void {
  res.status(200).json(
    withMismatch(
      {
        amountCents: 0,
        billableMinutes: 0,
        freeMinutes: getFreeMinutes(freeAvailable),
        checkoutUrl: null,
        freeHourApplied: freeAvailable,
      },
      mismatch
    )
  )
}

async function handlePaidCheckout(
  parsed: ParsedRecordedBody,
  charge: { amount: number; freeAvailable: boolean },
  ctx: { req: ApiRequest; res: ApiResponse; mismatch: DurationMismatch | null }
): Promise<void> {
  const { amount, freeAvailable } = charge
  const billableMinutes = getBillableMinutes(parsed.actualMinutes as number, freeAvailable)
  const freeMinutes = getFreeMinutes(freeAvailable)
  const baseUrl = getBaseUrl(ctx.req)
  const session = await createRecordedCheckout(
    parsed,
    amount,
    billableMinutes,
    freeAvailable,
    baseUrl,
    ctx.res
  )
  if (!session) return
  // Best-effort: email the customer their payment link. A delivery failure must
  // not undo the charge — the Checkout session already exists and the recording
  // processor also surfaces the URL. Needs a verified Resend sending domain;
  // until then this logs a warning and moves on (see docs/recording-pipeline.md).
  try {
    await sendPaymentLinkEmail({
      clientEmail: parsed.email,
      amountCents: amount,
      checkoutUrl: session.url,
      billableMinutes,
    })
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn(`[recorded-billing] payment-link email failed: ${errorText(e)}`)
  }
  ctx.res.status(200).json(
    withMismatch(
      {
        amountCents: amount,
        billableMinutes,
        freeMinutes,
        checkoutUrl: session.url,
        sessionId: session.id,
      },
      ctx.mismatch
    )
  )
}

export async function handleCheckoutResult(
  parsed: ParsedRecordedBody,
  amount: number,
  freeAvailable: boolean,
  ctx: { req: ApiRequest; res: ApiResponse; mismatch: DurationMismatch | null }
): Promise<void> {
  if (amount <= 0) {
    sendFreeCheckoutResponse(freeAvailable, ctx.mismatch, ctx.res)
    return
  }
  await handlePaidCheckout(parsed, { amount, freeAvailable }, ctx)
}
