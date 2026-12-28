import type { MemoryState } from './memoryState.js'
import type { DeadLetterNotice, ExpiryPolicy, ReleaseResult } from './store.js'
import type { OutboxJobRow } from './types.js'

const DAY_MS = 24 * 60 * 60 * 1000
const LEASE_EXPIRED = 'LEASE_EXPIRED'

export function isExpiredLease(job: OutboxJobRow, nowMs: number): boolean {
  return job.status === 'leased' && job.leasedUntil !== null && Date.parse(job.leasedUntil) < nowMs
}

export function leaseExpiredNotice(job: OutboxJobRow): DeadLetterNotice {
  return {
    eventId: job.eventId,
    eventType: job.eventType,
    attempts: job.attempts,
    lastError: LEASE_EXPIRED,
  }
}

function releasePending(job: OutboxJobRow, now: Date, policy: ExpiryPolicy): void {
  job.status = 'pending'
  job.availableAt = new Date(now.getTime() + policy.backoffMs(job.attempts)).toISOString()
  job.lastError = LEASE_EXPIRED
  job.leaseOwner = null
  job.leasedUntil = null
}

async function deadLetterExpired(
  job: OutboxJobRow,
  now: Date,
  policy: ExpiryPolicy
): Promise<void> {
  job.status = 'dead_letter'
  job.deadLetterAt = now.toISOString()
  job.lastError = LEASE_EXPIRED
  job.leaseOwner = null
  job.leasedUntil = null
  if (policy.onDeadLetter) {
    await policy.onDeadLetter(leaseExpiredNotice(job))
  }
}

export async function releaseExpiredLeasesIn(
  state: MemoryState,
  now: Date,
  policy: ExpiryPolicy
): Promise<ReleaseResult> {
  const nowMs = now.getTime()
  let released = 0
  for (const job of state.jobs.values()) {
    if (!isExpiredLease(job, nowMs)) continue
    job.attempts += 1
    released += 1
    if (job.attempts >= policy.maxAttempts) await deadLetterExpired(job, now, policy)
    else releasePending(job, now, policy)
  }
  return { released }
}

export async function cleanupPublishedIn(state: MemoryState, now: Date): Promise<number> {
  const cutoff = now.getTime() - 7 * DAY_MS
  let removed = 0
  for (const [id, job] of [...state.jobs.entries()]) {
    if (job.status !== 'sent' || job.publishedAt === null) continue
    if (Date.parse(job.publishedAt) >= cutoff) continue
    state.jobs.delete(id)
    removed += 1
  }
  return removed
}
