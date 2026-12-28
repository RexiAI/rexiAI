import { sendError } from './_lib/delivery/http.js'
import { ingestNoEncajaSubmission } from './_lib/delivery/ingestNoEncaja.js'
import {
  readSubmission,
  resolveStore,
  respondWithIngest,
  type DeliveryHttpDeps,
} from './_lib/delivery/quizHttp.js'
import type { ApiRequest, ApiResponse } from './_lib/httpTypes.js'
import { parseNoEncajaSubmit } from './_lib/quiz/parseQuizSubmit.js'
import { requireMethod } from './_lib/routeGuards.js'

const POST_ONLY = ['POST']

export async function handleQuizNoEncaja(
  req: ApiRequest,
  res: ApiResponse,
  deps: DeliveryHttpDeps = {}
): Promise<void> {
  if (!requireMethod(req, res, POST_ONLY)) return
  const parsed = readSubmission({
    req,
    res,
    parse: parseNoEncajaSubmit,
    invalidMessage: 'Invalid follow-up payload',
  })
  if (!parsed) return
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
  await respondWithIngest({
    res,
    run: () =>
      ingestNoEncajaSubmission({
        store,
        idempotencyKey: parsed.key,
        lead: parsed.payload,
        now: deps.now,
      }),
  })
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  await handleQuizNoEncaja(req, res)
}
