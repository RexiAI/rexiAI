import { createHmac } from 'node:crypto'

import { safeEqualStrings } from '../src/domain/safeEqual.js'

import { envValue } from './_lib/admin/env.js'
import {
  calEventId,
  normalizeCalEvent,
  toBookingRecord,
  type NormalizedCalEvent,
} from './_lib/delivery/calEvent.js'
import { headerValue, sendError } from './_lib/delivery/http.js'
import { resolveStore, type DeliveryHttpDeps } from './_lib/delivery/quizHttp.js'
import type { ApiRequest, ApiResponse } from './_lib/httpTypes.js'
import { requireMethod } from './_lib/routeGuards.js'

const POST_ONLY = ['POST']

function signatureValid(secret: string, rawBody: string, provided: string): boolean {
  if (!provided) return false
  const expected = createHmac('sha256', secret).update(rawBody).digest('hex')
  return safeEqualStrings(provided.toLowerCase(), expected)
}

function parseBody(rawBody: string, body: unknown): unknown {
  if (!rawBody) return body
  try {
    return JSON.parse(rawBody) as unknown
  } catch {
    return null
  }
}

function validateRequest(req: ApiRequest, res: ApiResponse): NormalizedCalEvent | null {
  const secret = envValue('CAL_WEBHOOK_SECRET')
  if (!secret) {
    sendError({
      res,
      status: 503,
      code: 'CAL_WEBHOOK_NOT_CONFIGURED',
      message: 'Cal webhook is not configured',
    })
    return null
  }
  const rawBody = req.bodyRaw ?? (req.body === undefined ? '' : JSON.stringify(req.body))
  const provided = headerValue(req, 'x-cal-signature-256')
  if (!signatureValid(secret, rawBody, provided)) {
    sendError({ res, status: 401, code: 'INVALID_SIGNATURE', message: 'Invalid signature' })
    return null
  }
  const event = normalizeCalEvent(parseBody(rawBody, req.body))
  if (!event) {
    sendError({ res, status: 400, code: 'INVALID_EVENT', message: 'Invalid calendar event' })
    return null
  }
  return event
}

export type CalWebhookDeps = DeliveryHttpDeps

interface PersistInput {
  res: ApiResponse
  store: NonNullable<ReturnType<typeof resolveStore>>
  event: NormalizedCalEvent
  now?: Date
}

async function persistCalEvent(input: PersistInput): Promise<void> {
  const eventId = calEventId(input.event)
  const now = input.now === undefined ? new Date() : input.now
  try {
    const result = await input.store.applyBookingEvent(
      toBookingRecord({ event: input.event, eventId, now, kind: 'calcom' })
    )
    input.res.status(200).json({ ok: true, duplicate: result.duplicate })
  } catch {
    sendError({
      res: input.res,
      status: 503,
      code: 'DELIVERY_STORE_ERROR',
      message: 'Delivery store unavailable',
    })
  }
}

export async function handleCalWebhook(
  req: ApiRequest,
  res: ApiResponse,
  deps: CalWebhookDeps = {}
): Promise<void> {
  if (!requireMethod(req, res, POST_ONLY)) return
  const event = validateRequest(req, res)
  if (!event) return
  const store = resolveStore(deps)
  if (!store) {
    sendError({
      res,
      status: 503,
      code: 'DELIVERY_STORE_NOT_CONFIGURED',
      message: 'Delivery store is not configured',
    })
    return
  }
  await persistCalEvent({ res, store, event, now: deps.now })
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  await handleCalWebhook(req, res)
}
