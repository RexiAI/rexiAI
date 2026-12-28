import { createDefaultConsumers } from '../_lib/delivery/consumers/index.js'
import { authorizeCron } from '../_lib/delivery/cronGuard.js'
import { createDedupStoreFromEnv } from '../_lib/delivery/env.js'
import { sendError } from '../_lib/delivery/http.js'
import type { ConsumerRegistry } from '../_lib/delivery/outboxPolicy.js'
import { runBatch } from '../_lib/delivery/outboxRelay.js'
import { resolveStore, type DeliveryHttpDeps } from '../_lib/delivery/quizHttp.js'
import type { DeadLetterNotice, DedupStore } from '../_lib/delivery/store.js'
import type { ApiRequest, ApiResponse } from '../_lib/httpTypes.js'

export interface OutboxCronDeps extends DeliveryHttpDeps {
  dedupStore?: DedupStore
  consumers?: ConsumerRegistry
  fetchImpl?: typeof fetch
  random?: () => number
  alert?: (notice: DeadLetterNotice) => void | Promise<void>
}

function resolveConsumers(deps: OutboxCronDeps): ConsumerRegistry {
  if (deps.consumers) return deps.consumers
  const dedupStore = deps.dedupStore === undefined ? createDedupStoreFromEnv() : deps.dedupStore
  return createDefaultConsumers({ dedupStore, fetchImpl: deps.fetchImpl })
}

export async function handleOutboxCron(
  req: ApiRequest,
  res: ApiResponse,
  deps: OutboxCronDeps = {}
): Promise<void> {
  if (!authorizeCron(req, res)) return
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
  const summary = await runBatch({
    store,
    consumers: resolveConsumers(deps),
    now: deps.now === undefined ? new Date() : deps.now,
    workerId: 'cron',
    random: deps.random,
    alert: deps.alert,
  })
  res.status(200).json({
    claimed: summary.claimed,
    sent: summary.sent,
    retried: summary.retried,
    dead_lettered: summary.dead_lettered,
  })
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  await handleOutboxCron(req, res)
}
