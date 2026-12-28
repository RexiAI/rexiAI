import type { DeliverySqlClient } from './postgresClient.js'
import { mapInboxRow, mapJobRow } from './postgresRows.js'
import type { Row } from './postgresRows.js'
import {
  CLAIM_BATCH_SQL,
  CLEANUP_PUBLISHED_SQL,
  GET_EVENT_JOBS_SQL,
  GET_EVENT_SQL,
  MARK_DEAD_LETTER_SQL,
  MARK_FAILED_SQL,
  MARK_SENT_SQL,
  RELEASE_ONE_SQL,
  SELECT_EXPIRED_LEASES_SQL,
} from './postgresSql.js'
import type {
  ClaimBatchInput,
  ClaimResult,
  DeadLetterNotice,
  EventWithJobs,
  ExpiryPolicy,
  MarkFailedInput,
  ReleaseResult,
} from './store.js'
import type { OutboxJobRow } from './types.js'

async function runClaim(client: DeliverySqlClient, params: unknown[]): Promise<Row[]> {
  const query = { text: CLAIM_BATCH_SQL, params }
  if (client.transaction) {
    const results = await client.transaction([query])
    return results[0] ?? []
  }
  return client.query(query.text, query.params)
}

function expiredNotice(job: OutboxJobRow): DeadLetterNotice {
  return {
    eventId: job.eventId,
    eventType: job.eventType,
    attempts: job.attempts,
    lastError: job.lastError ?? 'LEASE_EXPIRED',
  }
}

async function claimBatchSql(
  client: DeliverySqlClient,
  input: ClaimBatchInput
): Promise<ClaimResult> {
  const leasedUntil = new Date(input.now.getTime() + input.leaseSeconds * 1000).toISOString()
  const rows = await runClaim(client, [
    input.now.toISOString(),
    input.limit,
    input.workerId,
    leasedUntil,
    input.maxAttempts,
  ])
  const mapped = rows.map(mapJobRow)
  return {
    jobs: mapped.filter((job) => job.status !== 'dead_letter'),
    deadLettered: mapped.filter((job) => job.status === 'dead_letter').map(expiredNotice),
  }
}

async function markSentSql(client: DeliverySqlClient, jobId: string, now: Date): Promise<void> {
  await client.query(MARK_SENT_SQL, [jobId, now.toISOString()])
}

async function markFailedSql(
  client: DeliverySqlClient,
  input: MarkFailedInput
): Promise<OutboxJobRow | null> {
  const rows = await client.query(MARK_FAILED_SQL, [
    input.jobId,
    input.errorCode,
    input.availableAt.toISOString(),
  ])
  return rows[0] ? mapJobRow(rows[0]) : null
}

async function markDeadLetterSql(
  client: DeliverySqlClient,
  input: { jobId: string; now: Date; errorCode: string }
): Promise<boolean> {
  const rows = await client.query(MARK_DEAD_LETTER_SQL, [
    input.jobId,
    input.now.toISOString(),
    input.errorCode,
  ])
  return rows.length > 0
}

async function getEventWithJobsSql(
  client: DeliverySqlClient,
  eventId: string
): Promise<EventWithJobs | null> {
  const events = await client.query(GET_EVENT_SQL, [eventId])
  if (!events[0]) return null
  const jobs = await client.query(GET_EVENT_JOBS_SQL, [eventId])
  return { event: mapInboxRow(events[0]), jobs: jobs.map(mapJobRow) }
}

async function releaseExpiredLeasesSql(
  client: DeliverySqlClient,
  now: Date,
  policy: ExpiryPolicy
): Promise<ReleaseResult> {
  const rows = await client.query(SELECT_EXPIRED_LEASES_SQL, [now.toISOString()])
  let released = 0
  for (const row of rows) {
    const job = mapJobRow(row)
    const attempts = job.attempts + 1
    const dead = attempts >= policy.maxAttempts
    const availableAt = new Date(now.getTime() + policy.backoffMs(attempts)).toISOString()
    await client.query(RELEASE_ONE_SQL, [
      job.id,
      dead ? 'dead_letter' : 'pending',
      availableAt,
      dead ? now.toISOString() : null,
    ])
    released += 1
    if (dead && policy.onDeadLetter) {
      await policy.onDeadLetter({
        eventId: job.eventId,
        eventType: job.eventType,
        attempts,
        lastError: 'LEASE_EXPIRED',
      })
    }
  }
  return { released }
}

async function cleanupPublishedSql(client: DeliverySqlClient, now: Date): Promise<number> {
  const rows = await client.query(CLEANUP_PUBLISHED_SQL, [now.toISOString()])
  return rows.length
}

export const outboxOps = {
  claimBatch: claimBatchSql,
  markSent: markSentSql,
  markFailed: markFailedSql,
  markDeadLetter: markDeadLetterSql,
  getEventWithJobs: getEventWithJobsSql,
  releaseExpiredLeases: releaseExpiredLeasesSql,
  cleanupPublished: cleanupPublishedSql,
}
