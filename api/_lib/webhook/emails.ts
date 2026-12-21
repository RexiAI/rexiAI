import {
  sendClientEmail,
  sendOperatorEmail,
  type OperatorEmailInput,
} from '../../../src/domain/email.js'
import type { Locale } from '../../../src/domain/locale.js'
import { errorText } from '../errorText.js'
import type { ApiResponse } from '../httpTypes.js'

import { emailSentForBooking } from './state.js'

type OperatorEmailFields = {
  email: string
  clientName?: string
  date: string
  startTime: string
  hours: number
  amountTotal: number
  bookingId: string
  joinUrl?: string | null
  kind?: 'reservation' | 'charge'
  slotConflictWith?: string | null
}

/**
 * The operator-email payload for one booking. Additive fields are spread only
 * when present: a session with no name metadata (a legacy booking, or the
 * recorded-billing charge) must produce the pre-spec-008 body byte for byte.
 */
function operatorEmailPayload(data: OperatorEmailFields): OperatorEmailInput {
  return {
    clientEmail: data.email,
    date: data.date,
    startTime: data.startTime,
    hours: Number.isFinite(data.hours) ? data.hours : 1,
    amountCents: data.amountTotal,
    joinUrl: data.joinUrl ?? null,
    ...(data.clientName ? { clientName: data.clientName } : {}),
    ...(data.kind ? { kind: data.kind } : {}),
    ...(data.slotConflictWith ? { slotConflictWith: data.slotConflictWith } : {}),
  }
}

export async function trySendEmail(data: OperatorEmailFields, res: ApiResponse): Promise<boolean> {
  try {
    await sendOperatorEmail(operatorEmailPayload(data))
    emailSentForBooking.add(data.bookingId)
    return true
  } catch (e) {
    console.error(`[stripe-webhook] operator email failed: ${errorText(e)}`)
    res.status(500).json({ error: { code: 'EMAIL_ERROR', message: 'Email delivery failed' } })
    return false
  }
}

/**
 * The client confirmation is intentionally NOT allowed to fail the webhook.
 * Returning 5xx here would make Stripe retry the whole event, re-running the
 * operator-side effects (calendar insert, operator mail) for a problem that is
 * purely on the client-mail path. The failure is logged and swallowed instead.
 *
 * NOTE: with the Resend sandbox sender this call fails for every real client
 * address by design — see sendClientEmail in src/domain/email.ts.
 */
export async function trySendClientEmail(data: {
  email: string
  date: string
  startTime: string
  hours: number
  joinUrl?: string | null
  locale?: Locale
  /** The token persisted on the event; the confirmation carries its link. */
  rescheduleToken?: string | null
}): Promise<void> {
  try {
    await sendClientEmail(
      {
        clientEmail: data.email,
        date: data.date,
        startTime: data.startTime,
        hours: Number.isFinite(data.hours) ? data.hours : 1,
        joinUrl: data.joinUrl ?? null,
        locale: data.locale,
      },
      undefined,
      { rescheduleToken: data.rescheduleToken ?? null }
    )
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error(`[stripe-webhook] client confirmation email failed: ${errorText(e)}`)
  }
}
