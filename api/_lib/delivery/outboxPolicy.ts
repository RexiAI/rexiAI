import type { OutboxJobRow, OutboxTopic } from './types.js'

export const MAX_ATTEMPTS: number = 5
export const LEASE_SECONDS: number = 60
export const BACKOFF_BASE_SECONDS: number = 30
export const BACKOFF_FACTOR: number = 2
export const BACKOFF_CAP_SECONDS: number = 3600
export const BATCH_SIZE: number = 20
const JITTER_CAP_SECONDS: number = 300

export type DeliveryOutcome =
  { ok: true } | { ok: false; classification: 'transient' | 'permanent'; code: string }

export type OutboxConsumer = (job: OutboxJobRow) => Promise<DeliveryOutcome>

export type ConsumerRegistry = Partial<Record<OutboxTopic, OutboxConsumer>>

export function backoffDelaySeconds(attempts: number, random: () => number): number {
  const raw = BACKOFF_BASE_SECONDS * BACKOFF_FACTOR ** (attempts - 1)
  const base = Math.min(BACKOFF_CAP_SECONDS, raw)
  const jitterBound = Math.min(base, JITTER_CAP_SECONDS)
  const sample = random()
  const safeSample = Number.isFinite(sample) ? Math.max(0, Math.min(1, sample)) : 0
  const jitter = Math.floor(safeSample * jitterBound)
  return base + jitter
}
