import type {
  BookingResolution,
  BookingStateRow,
  InboxEventRecord,
  OutboxJobRow,
  OutboxStatus,
  OutboxTopic,
} from './types.js'

export type Row = Record<string, unknown>

function str(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function nullableStr(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}

function iso(value: unknown): string | null {
  if (value instanceof Date) return value.toISOString()
  return typeof value === 'string' ? value : null
}

function num(value: unknown): number {
  return typeof value === 'number' ? value : Number(value)
}

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  return value as Record<string, unknown>
}

function parseJsonObject(text: string): Record<string, unknown> {
  try {
    return asRecord(JSON.parse(text) as unknown)
  } catch {
    return {}
  }
}

function jsonObj(value: unknown): Record<string, unknown> {
  if (typeof value === 'string') return parseJsonObject(value)
  return asRecord(value)
}

export function mapInboxRow(row: Row): InboxEventRecord {
  return {
    eventId: str(row['event_id']),
    kind: str(row['kind']) as InboxEventRecord['kind'],
    brand: str(row['brand']),
    payload: jsonObj(row['payload']),
    triggerEvent: nullableStr(row['trigger_event']),
    bookingUid: nullableStr(row['booking_uid']),
    startTime: iso(row['start_time']),
    sourceCreatedAt: iso(row['source_created_at']),
    receivedAt: iso(row['received_at']) ?? '',
  }
}

export function mapJobRow(row: Row): OutboxJobRow {
  return {
    id: str(row['id']),
    eventId: str(row['event_id']),
    eventType: str(row['event_type']) as OutboxTopic,
    payload: jsonObj(row['payload']),
    aggregateType: str(row['aggregate_type']),
    aggregateId: str(row['aggregate_id']),
    createdAt: iso(row['created_at']) ?? '',
    publishedAt: iso(row['published_at']),
    status: str(row['status']) as OutboxStatus,
    attempts: num(row['attempts']),
    availableAt: iso(row['available_at']) ?? '',
    leasedUntil: iso(row['leased_until']),
    leaseOwner: nullableStr(row['lease_owner']),
    lastError: nullableStr(row['last_error']),
    deadLetterAt: iso(row['dead_letter_at']),
    sentAt: iso(row['sent_at']),
  }
}

export function mapBookingRow(row: Row): BookingStateRow {
  return {
    bookingUid: str(row['booking_uid']),
    status: str(row['status']) as BookingStateRow['status'],
    version: iso(row['version']) ?? '',
    latestEventId: str(row['latest_event_id']),
    startTime: iso(row['start_time']) ?? '',
    updatedAt: iso(row['updated_at']) ?? '',
  }
}

export function mapTransitionRow(row: Row): {
  id: string
  bookingUid: string
  eventId: string
  triggerEvent: string
  startTime: string
  sourceCreatedAt: string
  resolution: BookingResolution
  recordedAt: string
} {
  return {
    id: str(row['id']),
    bookingUid: str(row['booking_uid']),
    eventId: str(row['event_id']),
    triggerEvent: str(row['trigger_event']),
    startTime: iso(row['start_time']) ?? '',
    sourceCreatedAt: iso(row['source_created_at']) ?? '',
    resolution: str(row['resolution']) as BookingResolution,
    recordedAt: iso(row['recorded_at']) ?? '',
  }
}
