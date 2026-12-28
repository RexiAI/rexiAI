import { isExpiredLease, leaseExpiredNotice } from './memoryRecovery.js'
import type { MemoryState } from './memoryState.js'
import type { ClaimBatchInput, ClaimResult, DeadLetterNotice, MarkFailedInput } from './store.js'
import type { OutboxJobRow } from './types.js'

const LEASE_EXPIRED = 'LEASE_EXPIRED'

function isDuePending(job: OutboxJobRow, nowMs: number): boolean {
  return job.status === 'pending' && Date.parse(job.availableAt) <= nowMs
}

function leaseJob(job: OutboxJobRow, input: ClaimBatchInput): void {
  job.status = 'leased'
  job.leaseOwner = input.workerId
  job.leasedUntil = new Date(input.now.getTime() + input.leaseSeconds * 1000).toISOString()
}

function expireOnClaim(
  job: OutboxJobRow,
  input: ClaimBatchInput,
  nowIso: string
): DeadLetterNotice | null {
  job.attempts += 1
  if (job.attempts < input.maxAttempts) {
    leaseJob(job, input)
    return null
  }
  job.status = 'dead_letter'
  job.deadLetterAt = nowIso
  job.lastError = LEASE_EXPIRED
  job.leaseOwner = null
  job.leasedUntil = null
  return leaseExpiredNotice(job)
}

export async function claimBatchIn(
  state: MemoryState,
  input: ClaimBatchInput
): Promise<ClaimResult> {
  const nowMs = input.now.getTime()
  const nowIso = input.now.toISOString()
  const claimed: OutboxJobRow[] = []
  const deadLettered: DeadLetterNotice[] = []
  const ordered = [...state.jobs.values()].sort(
    (a, b) => Date.parse(a.availableAt) - Date.parse(b.availableAt)
  )
  for (const job of ordered) {
    if (claimed.length >= input.limit) break
    if (isDuePending(job, nowMs)) {
      leaseJob(job, input)
      claimed.push({ ...job })
      continue
    }
    if (!isExpiredLease(job, nowMs)) continue
    const notice = expireOnClaim(job, input, nowIso)
    if (notice) deadLettered.push(notice)
    else claimed.push({ ...job })
  }
  return { jobs: claimed, deadLettered }
}

export async function markSentIn(state: MemoryState, jobId: string, now: Date): Promise<void> {
  const job = state.jobs.get(jobId)
  if (!job) return
  const nowIso = now.toISOString()
  job.status = 'sent'
  job.sentAt = nowIso
  job.publishedAt = nowIso
  job.leaseOwner = null
  job.leasedUntil = null
}

export async function markFailedIn(
  state: MemoryState,
  input: MarkFailedInput
): Promise<OutboxJobRow | null> {
  const job = state.jobs.get(input.jobId)
  if (!job) return null
  job.attempts += 1
  job.status = 'pending'
  job.lastError = input.errorCode
  job.availableAt = input.availableAt.toISOString()
  job.leaseOwner = null
  job.leasedUntil = null
  return { ...job }
}

export async function markDeadLetterIn(
  state: MemoryState,
  input: { jobId: string; now: Date; errorCode: string }
): Promise<boolean> {
  const job = state.jobs.get(input.jobId)
  if (!job || job.status === 'dead_letter') return false
  job.status = 'dead_letter'
  job.deadLetterAt = input.now.toISOString()
  job.lastError = input.errorCode
  job.leaseOwner = null
  job.leasedUntil = null
  return true
}
