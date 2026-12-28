import { planBookingTransition } from './bookingState.js'
import { inboxRecord, jobRowFrom, nextId, type MemoryState } from './memoryState.js'
import type {
  BookingApplyResult,
  BookingEventRecord,
  EventWithJobs,
  InsertInboxResult,
} from './store.js'
import type {
  BookingResolution,
  BookingTransitionRow,
  InboxEventInput,
  NewOutboxJob,
  OutboxJobRow,
} from './types.js'

export interface InsertPlan {
  jobs: NewOutboxJob[]
  onAfterInboxInsert?: () => void
}

function uniqueTopics(jobs: NewOutboxJob[]): NewOutboxJob[] {
  const seen = new Set<string>()
  return jobs.filter((job) => {
    if (seen.has(job.eventType)) return false
    seen.add(job.eventType)
    return true
  })
}

export async function insertInboxIn(
  state: MemoryState,
  event: InboxEventInput,
  plan: InsertPlan
): Promise<InsertInboxResult> {
  if (state.inbox.has(event.eventId)) {
    return { inserted: false, event_id: event.eventId }
  }
  const nowIso = new Date().toISOString()
  const staged = uniqueTopics(plan.jobs).map((job) => jobRowFrom(state, job, nowIso))
  plan.onAfterInboxInsert?.()
  state.inbox.set(event.eventId, inboxRecord(event, nowIso))
  for (const job of staged) {
    state.jobs.set(job.id, job)
  }
  return { inserted: true, event_id: event.eventId }
}

export async function getEventWithJobsIn(
  state: MemoryState,
  eventId: string
): Promise<EventWithJobs | null> {
  const event = state.inbox.get(eventId)
  if (!event) return null
  const jobs: OutboxJobRow[] = [...state.jobs.values()]
    .filter((job) => job.eventId === eventId)
    .map((job) => ({ ...job }))
  return { event: { ...event }, jobs }
}

function stageTransition(
  state: MemoryState,
  event: BookingEventRecord,
  resolution: BookingResolution
): void {
  const transition: BookingTransitionRow = {
    id: nextId(state, 'tr'),
    bookingUid: event.bookingUid,
    eventId: event.eventId,
    triggerEvent: event.triggerEvent,
    startTime: event.startTime,
    sourceCreatedAt: event.sourceCreatedAt,
    resolution,
    recordedAt: event.now.toISOString(),
  }
  state.transitions.push(transition)
}

export async function applyBookingEventIn(
  state: MemoryState,
  event: BookingEventRecord
): Promise<BookingApplyResult> {
  if (state.inbox.has(event.eventId)) {
    return { duplicate: true, applied: false, resolution: null, event_id: event.eventId }
  }
  const current = state.bookings.get(event.bookingUid) ?? null
  const plan = planBookingTransition({ state: current, event, now: event.now })
  const nowIso = event.now.toISOString()
  state.inbox.set(event.eventId, inboxRecord(event, nowIso))
  stageTransition(state, event, plan.resolution)
  if (plan.nextState) state.bookings.set(event.bookingUid, plan.nextState)
  for (const job of plan.jobs) {
    const row = jobRowFrom(state, job, nowIso)
    state.jobs.set(row.id, row)
  }
  return {
    duplicate: false,
    applied: plan.resolution === 'applied',
    resolution: plan.resolution,
    event_id: event.eventId,
  }
}
