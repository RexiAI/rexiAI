import { alertDeadLetter } from './alert.js'
import {
  BATCH_SIZE,
  backoffDelaySeconds,
  LEASE_SECONDS,
  MAX_ATTEMPTS,
  type ConsumerRegistry,
  type DeliveryOutcome,
} from './outboxPolicy.js'
import type { DeadLetterNotice, DeliveryStore } from './store.js'
import type { OutboxJobRow } from './types.js'

export {
  BACKOFF_BASE_SECONDS,
  BACKOFF_CAP_SECONDS,
  BACKOFF_FACTOR,
  BATCH_SIZE,
  LEASE_SECONDS,
  MAX_ATTEMPTS,
  backoffDelaySeconds,
  type ConsumerRegistry,
  type DeliveryOutcome,
  type OutboxConsumer,
} from './outboxPolicy.js'

type AlertFn = (notice: DeadLetterNotice) => void | Promise<void>

export interface RunBatchInput {
  store: DeliveryStore
  consumers: ConsumerRegistry
  now: Date
  workerId: string
  random?: () => number
  alert?: AlertFn
}

export interface BatchSummary {
  claimed: number
  sent: number
  retried: number
  dead_lettered: number
}

interface RelayContext {
  store: DeliveryStore
  consumers: ConsumerRegistry
  now: Date
  random: () => number
  alert: AlertFn
}

async function invokeConsumer(ctx: RelayContext, job: OutboxJobRow): Promise<DeliveryOutcome> {
  const consumer = ctx.consumers[job.eventType]
  if (!consumer) {
    return { ok: false, classification: 'permanent', code: 'NO_CONSUMER' }
  }
  try {
    return await consumer(job)
  } catch {
    return { ok: false, classification: 'transient', code: 'NETWORK' }
  }
}

async function deadLetter(ctx: RelayContext, job: OutboxJobRow, errorCode: string): Promise<void> {
  const changed = await ctx.store.markDeadLetter(job.id, ctx.now, errorCode)
  if (!changed) return
  await ctx.alert({
    eventId: job.eventId,
    eventType: job.eventType,
    attempts: job.attempts,
    lastError: errorCode,
  })
}

async function recordFailure(
  ctx: RelayContext,
  job: OutboxJobRow,
  outcome: Extract<DeliveryOutcome, { ok: false }>
): Promise<'retried' | 'dead_lettered'> {
  const exhausted = job.attempts + 1 >= MAX_ATTEMPTS
  if (outcome.classification === 'permanent' || exhausted) {
    await deadLetter(ctx, job, outcome.code)
    return 'dead_lettered'
  }
  const delayMs = backoffDelaySeconds(job.attempts + 1, ctx.random) * 1000
  await ctx.store.markFailed({
    jobId: job.id,
    now: ctx.now,
    errorCode: outcome.code,
    availableAt: new Date(ctx.now.getTime() + delayMs),
  })
  return 'retried'
}

async function deliverOne(
  ctx: RelayContext,
  job: OutboxJobRow
): Promise<'sent' | 'retried' | 'dead_lettered'> {
  const outcome = await invokeConsumer(ctx, job)
  if (outcome.ok) {
    await ctx.store.markSent(job.id, ctx.now)
    return 'sent'
  }
  return recordFailure(ctx, job, outcome)
}

export async function runBatch(input: RunBatchInput): Promise<BatchSummary> {
  const ctx: RelayContext = {
    store: input.store,
    consumers: input.consumers,
    now: input.now,
    random: input.random ?? Math.random,
    alert: input.alert ?? alertDeadLetter,
  }
  const claim = await input.store.claimBatch({
    now: input.now,
    workerId: input.workerId,
    limit: BATCH_SIZE,
    leaseSeconds: LEASE_SECONDS,
    maxAttempts: MAX_ATTEMPTS,
  })
  const summary: BatchSummary = {
    claimed: claim.jobs.length,
    sent: 0,
    retried: 0,
    dead_lettered: 0,
  }
  for (const notice of claim.deadLettered) {
    await ctx.alert(notice)
    summary.dead_lettered += 1
  }
  for (const job of claim.jobs) {
    const key = await deliverOne(ctx, job)
    summary[key] += 1
  }
  return summary
}

export function publishPending(input: RunBatchInput): Promise<BatchSummary> {
  return runBatch(input)
}

export { recoverExpiredLeases } from './outboxRecovery.js'
