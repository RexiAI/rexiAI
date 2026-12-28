import { isUuid } from '../admin/adsStore.js'
import type { ApiRequest, ApiResponse } from '../httpTypes.js'

import { createDeliveryStoreFromEnv } from './env.js'
import { headerValue, sendError } from './http.js'
import type { DeliveryStore } from './store.js'

export interface DeliveryHttpDeps {
  store?: DeliveryStore | null
  now?: Date
}

export function resolveStore(deps: DeliveryHttpDeps): DeliveryStore | null {
  if (deps.store !== undefined) return deps.store
  return createDeliveryStoreFromEnv()
}

export function readIdempotencyKey(req: ApiRequest): string | null {
  const key = headerValue(req, 'idempotency-key')
  return isUuid(key) ? key : null
}

export interface SubmissionGuardInput<T> {
  req: ApiRequest
  res: ApiResponse
  parse: (body: unknown) => T | null
  invalidMessage: string
}

export function readSubmission<T>(
  input: SubmissionGuardInput<T>
): { key: string; payload: T } | null {
  const key = readIdempotencyKey(input.req)
  if (!key) {
    sendError({
      res: input.res,
      status: 400,
      code: 'INVALID_IDEMPOTENCY_KEY',
      message: 'Idempotency-Key must be a UUID',
    })
    return null
  }
  const payload = input.parse(input.req.body)
  if (!payload) {
    sendError({
      res: input.res,
      status: 400,
      code: 'INVALID_PAYLOAD',
      message: input.invalidMessage,
    })
    return null
  }
  return { key, payload }
}

export async function respondWithIngest(input: {
  res: ApiResponse
  run: () => Promise<{ event_id: string }>
}): Promise<void> {
  try {
    const result = await input.run()
    input.res.status(202).json({ event_id: result.event_id })
  } catch {
    sendError({
      res: input.res,
      status: 503,
      code: 'DELIVERY_STORE_ERROR',
      message: 'Delivery store unavailable',
    })
  }
}
