import type {
  BookingStateRow,
  BookingTransitionRow,
  InboxEventInput,
  InboxEventRecord,
  NewOutboxJob,
  OutboxJobRow,
} from './types.js'

export interface MemoryState {
  inbox: Map<string, InboxEventRecord>
  jobs: Map<string, OutboxJobRow>
  bookings: Map<string, BookingStateRow>
  transitions: BookingTransitionRow[]
  seq: number
}

export function newMemoryState(): MemoryState {
  return {
    inbox: new Map(),
    jobs: new Map(),
    bookings: new Map(),
    transitions: [],
    seq: 0,
  }
}

export function nextId(state: MemoryState, prefix: string): string {
  state.seq += 1
  return `${prefix}_${state.seq}`
}

export function inboxRecord(event: InboxEventInput, nowIso: string): InboxEventRecord {
  return {
    ...event,
    triggerEvent: event.triggerEvent ?? null,
    bookingUid: event.bookingUid ?? null,
    startTime: event.startTime ?? null,
    sourceCreatedAt: event.sourceCreatedAt ?? null,
    receivedAt: nowIso,
  }
}

export function jobRowFrom(state: MemoryState, job: NewOutboxJob, nowIso: string): OutboxJobRow {
  return {
    id: nextId(state, 'job'),
    eventId: job.eventId,
    eventType: job.eventType,
    payload: job.payload,
    aggregateType: job.aggregateType,
    aggregateId: job.aggregateId,
    createdAt: nowIso,
    publishedAt: null,
    status: 'pending',
    attempts: 0,
    availableAt: nowIso,
    leasedUntil: null,
    leaseOwner: null,
    lastError: null,
    deadLetterAt: null,
    sentAt: null,
  }
}
