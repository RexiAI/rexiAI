import { planBookingTransition } from './bookingState.js'
import {
  GET_BOOKING_STATE_SQL,
  GET_TRANSITIONS_SQL,
  INSERT_BOOKING_JOBS_SQL,
  INSERT_TRANSITION_SQL,
  UPSERT_BOOKING_STATE_SQL,
} from './postgresBookingSql.js'
import type { DeliverySqlClient, SqlQuery } from './postgresClient.js'
import { mapBookingRow, mapTransitionRow } from './postgresRows.js'
import { INSERT_INBOX_SQL, INBOX_EXISTS_SQL } from './postgresSql.js'
import type { BookingApplyResult, BookingEventRecord } from './store.js'
import type { BookingStateRow, BookingTransitionRow } from './types.js'

export async function getBookingStateSql(
  client: DeliverySqlClient,
  bookingUid: string
): Promise<BookingStateRow | null> {
  const rows = await client.query(GET_BOOKING_STATE_SQL, [bookingUid])
  return rows[0] ? mapBookingRow(rows[0]) : null
}

function bookingParams(event: BookingEventRecord): unknown[] {
  return [
    event.eventId,
    event.kind,
    event.brand,
    JSON.stringify(event.payload),
    event.triggerEvent,
    event.bookingUid,
    event.startTime,
    event.sourceCreatedAt,
  ]
}

function writeQueries(
  event: BookingEventRecord,
  plan: ReturnType<typeof planBookingTransition>
): SqlQuery[] {
  const queries: SqlQuery[] = [
    {
      text: INSERT_TRANSITION_SQL,
      params: [
        event.bookingUid,
        event.eventId,
        event.triggerEvent,
        event.startTime,
        event.sourceCreatedAt,
        plan.resolution,
      ],
    },
  ]
  if (plan.nextState) {
    const stateRow = plan.nextState
    queries.push({
      text: UPSERT_BOOKING_STATE_SQL,
      params: [
        stateRow.bookingUid,
        stateRow.status,
        stateRow.version,
        stateRow.latestEventId,
        stateRow.startTime,
        stateRow.updatedAt,
      ],
    })
  }
  if (plan.jobs.length > 0) {
    const jobs = plan.jobs.map((job) => ({
      event_type: job.eventType,
      payload: job.payload,
      aggregate_type: job.aggregateType,
      aggregate_id: job.aggregateId,
    }))
    queries.push({
      text: INSERT_BOOKING_JOBS_SQL,
      params: [event.eventId, JSON.stringify(jobs)],
    })
  }
  return queries
}

async function runWrites(client: DeliverySqlClient, queries: SqlQuery[]): Promise<void> {
  if (client.transaction) {
    await client.transaction(queries)
    return
  }
  for (const query of queries) {
    await client.query(query.text, query.params)
  }
}

/**
 * Neon's HTTP transaction is non-interactive, so the state machine is resolved
 * in memory and the resulting write batch (inbox + transition + state + jobs)
 * commits atomically in one transaction. A pre-check short-circuits duplicates;
 * the inbox unique key remains the final backstop.
 */
export async function applyBookingEventSql(
  client: DeliverySqlClient,
  event: BookingEventRecord
): Promise<BookingApplyResult> {
  const existing = await client.query(INBOX_EXISTS_SQL, [event.eventId])
  if (existing.length > 0) {
    return { duplicate: true, applied: false, resolution: null, event_id: event.eventId }
  }
  const current = await getBookingStateSql(client, event.bookingUid)
  const plan = planBookingTransition({ state: current, event, now: event.now })
  const queries: SqlQuery[] = [
    { text: INSERT_INBOX_SQL, params: bookingParams(event) },
    ...writeQueries(event, plan),
  ]
  await runWrites(client, queries)
  return {
    duplicate: false,
    applied: plan.resolution === 'applied',
    resolution: plan.resolution,
    event_id: event.eventId,
  }
}

export async function listBookingTransitionsSql(
  client: DeliverySqlClient,
  bookingUid: string
): Promise<BookingTransitionRow[]> {
  const rows = await client.query(GET_TRANSITIONS_SQL, [bookingUid])
  return rows.map(mapTransitionRow)
}
