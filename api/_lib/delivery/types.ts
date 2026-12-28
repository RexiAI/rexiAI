export const OUTBOX_TOPICS = [
  'email.visitor',
  'email.operator',
  'crm.contact',
  'crm.opportunity',
  'meta.complete',
  'meta.lead',
  'meta.schedule',
  'crm.booking',
] as const

export type OutboxTopic = (typeof OUTBOX_TOPICS)[number]
export type OutboxStatus = 'pending' | 'leased' | 'sent' | 'dead_letter'
export type InboxKind = 'quiz' | 'noencaja' | 'calcom' | 'reconciliation'
export type BookingStatus = 'scheduled' | 'rescheduled' | 'cancelled'
export type BookingResolution = 'applied' | 'ignored_stale' | 'ignored_after_cancel' | 'conflict'
export type CalTrigger = 'BOOKING_CREATED' | 'BOOKING_RESCHEDULED' | 'BOOKING_CANCELLED'

export interface InboxEventInput {
  eventId: string
  kind: InboxKind
  brand: string
  payload: Record<string, unknown>
  triggerEvent?: string | null
  bookingUid?: string | null
  startTime?: string | null
  sourceCreatedAt?: string | null
}

export interface InboxEventRecord extends InboxEventInput {
  receivedAt: string
}

export interface NewOutboxJob {
  eventId: string
  eventType: OutboxTopic
  payload: Record<string, unknown>
  aggregateType: string
  aggregateId: string
}

export interface OutboxJobRow {
  id: string
  eventId: string
  eventType: OutboxTopic
  payload: Record<string, unknown>
  aggregateType: string
  aggregateId: string
  createdAt: string
  publishedAt: string | null
  status: OutboxStatus
  attempts: number
  availableAt: string
  leasedUntil: string | null
  leaseOwner: string | null
  lastError: string | null
  deadLetterAt: string | null
  sentAt: string | null
}

export interface BookingStateRow {
  bookingUid: string
  status: BookingStatus
  version: string
  latestEventId: string
  startTime: string
  updatedAt: string
}

export interface BookingTransitionRow {
  id: string
  bookingUid: string
  eventId: string
  triggerEvent: string
  startTime: string
  sourceCreatedAt: string
  resolution: BookingResolution
  recordedAt: string
}
