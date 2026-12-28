import {
  applyBookingEventSql,
  getBookingStateSql,
  listBookingTransitionsSql,
} from './postgresBooking.js'
import { createNeonSqlClient } from './postgresClient.js'
import type { DeliverySqlClient } from './postgresClient.js'
import { outboxOps } from './postgresOutbox.js'
import { INBOX_WITH_JOBS_SQL } from './postgresSql.js'
import type {
  BookingApplyResult,
  BookingEventRecord,
  ClaimBatchInput,
  ClaimResult,
  DeliveryStore,
  EventWithJobs,
  ExpiryPolicy,
  InsertInboxResult,
  MarkFailedInput,
  ReleaseResult,
} from './store.js'
import type {
  BookingStateRow,
  BookingTransitionRow,
  InboxEventInput,
  NewOutboxJob,
  OutboxJobRow,
} from './types.js'

function jobRowsJson(jobs: NewOutboxJob[]): string {
  const rows = jobs.map((job) => ({
    event_type: job.eventType,
    payload: job.payload,
    aggregate_type: job.aggregateType,
    aggregate_id: job.aggregateId,
  }))
  return JSON.stringify(rows)
}

/** Parameterized Postgres adapter over any DeliverySqlClient (Neon or fake). */
export function createSqlDeliveryStore(client: DeliverySqlClient): DeliveryStore {
  return {
    async insertInboxWithJobs(
      event: InboxEventInput,
      jobs: NewOutboxJob[]
    ): Promise<InsertInboxResult> {
      const rows = await client.query(INBOX_WITH_JOBS_SQL, [
        event.eventId,
        event.kind,
        event.brand,
        JSON.stringify(event.payload),
        event.triggerEvent ?? null,
        event.bookingUid ?? null,
        event.startTime ?? null,
        event.sourceCreatedAt ?? null,
        jobRowsJson(jobs),
      ])
      return { inserted: rows.length > 0, event_id: event.eventId }
    },
    claimBatch(input: ClaimBatchInput): Promise<ClaimResult> {
      return outboxOps.claimBatch(client, input)
    },
    markSent(jobId: string, now: Date): Promise<void> {
      return outboxOps.markSent(client, jobId, now)
    },
    markFailed(input: MarkFailedInput): Promise<OutboxJobRow | null> {
      return outboxOps.markFailed(client, input)
    },
    markDeadLetter(jobId: string, now: Date, errorCode: string): Promise<boolean> {
      return outboxOps.markDeadLetter(client, { jobId, now, errorCode })
    },
    getEventWithJobs(eventId: string): Promise<EventWithJobs | null> {
      return outboxOps.getEventWithJobs(client, eventId)
    },
    getBookingState(bookingUid: string): Promise<BookingStateRow | null> {
      return getBookingStateSql(client, bookingUid)
    },
    listBookingTransitions(bookingUid: string): Promise<BookingTransitionRow[]> {
      return listBookingTransitionsSql(client, bookingUid)
    },
    applyBookingEvent(event: BookingEventRecord): Promise<BookingApplyResult> {
      return applyBookingEventSql(client, event)
    },
    releaseExpiredLeases(now: Date, policy: ExpiryPolicy): Promise<ReleaseResult> {
      return outboxOps.releaseExpiredLeases(client, now, policy)
    },
    cleanupPublished(now: Date): Promise<number> {
      return outboxOps.cleanupPublished(client, now)
    },
  }
}

export function createPostgresDeliveryStore(connectionString: string): DeliveryStore {
  return createSqlDeliveryStore(createNeonSqlClient(connectionString))
}
