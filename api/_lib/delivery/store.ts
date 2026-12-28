import type {
  BookingResolution,
  BookingStateRow,
  BookingTransitionRow,
  InboxEventInput,
  InboxEventRecord,
  NewOutboxJob,
  OutboxJobRow,
  OutboxTopic,
} from './types.js'

export interface InsertInboxResult {
  inserted: boolean
  event_id: string
}

export interface ClaimBatchInput {
  now: Date
  workerId: string
  limit: number
  leaseSeconds: number
  maxAttempts: number
}

export interface DeadLetterNotice {
  eventId: string
  eventType: OutboxTopic
  attempts: number
  lastError: string
}

export interface ClaimResult {
  jobs: OutboxJobRow[]
  deadLettered: DeadLetterNotice[]
}

export interface MarkFailedInput {
  jobId: string
  now: Date
  errorCode: string
  availableAt: Date
}

export interface EventWithJobs {
  event: InboxEventRecord
  jobs: OutboxJobRow[]
}

export interface BookingEventRecord extends InboxEventInput {
  kind: 'calcom' | 'reconciliation'
  triggerEvent: string
  bookingUid: string
  startTime: string
  sourceCreatedAt: string
  attendeeEmail: string
  attendeePhone: string
  now: Date
}

export interface BookingApplyResult {
  duplicate: boolean
  applied: boolean
  resolution: BookingResolution | null
  event_id: string
}

export interface ExpiryPolicy {
  maxAttempts: number
  backoffMs: (attempts: number) => number
  onDeadLetter?: (notice: DeadLetterNotice) => void | Promise<void>
}

export interface ReleaseResult {
  released: number
}

export interface DeliveryStore {
  insertInboxWithJobs(event: InboxEventInput, jobs: NewOutboxJob[]): Promise<InsertInboxResult>
  claimBatch(input: ClaimBatchInput): Promise<ClaimResult>
  markSent(jobId: string, now: Date): Promise<void>
  markFailed(input: MarkFailedInput): Promise<OutboxJobRow | null>
  markDeadLetter(jobId: string, now: Date, errorCode: string): Promise<boolean>
  getEventWithJobs(eventId: string): Promise<EventWithJobs | null>
  getBookingState(bookingUid: string): Promise<BookingStateRow | null>
  listBookingTransitions(bookingUid: string): Promise<BookingTransitionRow[]>
  applyBookingEvent(event: BookingEventRecord): Promise<BookingApplyResult>
  releaseExpiredLeases(now: Date, policy: ExpiryPolicy): Promise<ReleaseResult>
  cleanupPublished(now: Date): Promise<number>
}

export interface DedupStore {
  alreadyProcessed(consumer: string, idempotencyKey: string): Promise<boolean>
  markProcessed(consumer: string, idempotencyKey: string): Promise<void>
}
