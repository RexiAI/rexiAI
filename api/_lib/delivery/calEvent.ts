import { createHash } from 'node:crypto'

import type { BookingEventRecord } from './store.js'
import type { CalTrigger } from './types.js'

export const CAL_TRIGGERS: CalTrigger[] = [
  'BOOKING_CREATED',
  'BOOKING_RESCHEDULED',
  'BOOKING_CANCELLED',
]

const ISO_TIMESTAMP_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/

export interface NormalizedCalEvent {
  triggerEvent: CalTrigger
  uid: string
  startTime: string
  createdAt: string
  attendeeEmail: string
  attendeeName: string
  rawPayload: Record<string, unknown>
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function asObject(value: unknown): Record<string, unknown> | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  return value as Record<string, unknown>
}

function isIsoTimestamp(value: unknown): value is string {
  if (typeof value !== 'string' || !ISO_TIMESTAMP_RE.test(value)) return false
  return !Number.isNaN(Date.parse(value))
}

function parseTrigger(value: unknown): CalTrigger | null {
  const trigger = text(value) as CalTrigger
  return CAL_TRIGGERS.includes(trigger) ? trigger : null
}

function firstAttendee(inner: Record<string, unknown>): { email: string; name: string } {
  const attendees = inner['attendees']
  if (!Array.isArray(attendees)) return { email: '', name: '' }
  const rec = asObject(attendees[0])
  if (!rec) return { email: '', name: '' }
  return { email: text(rec['email']), name: text(rec['name']) }
}

interface ParsedCore {
  triggerEvent: CalTrigger
  uid: string
  startTime: string
  createdAt: string
  inner: Record<string, unknown>
}

function parseCore(rec: Record<string, unknown>): ParsedCore | null {
  const triggerEvent = parseTrigger(rec['triggerEvent'])
  const createdAt = rec['createdAt']
  const inner = asObject(rec['payload'])
  if (!triggerEvent || !isIsoTimestamp(createdAt) || !inner) return null
  const uid = text(inner['uid'])
  const startTime = inner['startTime']
  if (!uid || !isIsoTimestamp(startTime)) return null
  return { triggerEvent, createdAt, inner, uid, startTime }
}

export function normalizeCalEvent(body: unknown): NormalizedCalEvent | null {
  const rec = asObject(body)
  if (!rec) return null
  const core = parseCore(rec)
  if (!core) return null
  const attendee = firstAttendee(core.inner)
  return {
    triggerEvent: core.triggerEvent,
    uid: core.uid,
    startTime: core.startTime,
    createdAt: core.createdAt,
    attendeeEmail: attendee.email,
    attendeeName: attendee.name,
    rawPayload: rec,
  }
}

export type CalEventIdInput = Pick<
  NormalizedCalEvent,
  'triggerEvent' | 'uid' | 'createdAt' | 'startTime'
>

export function calEventId(event: CalEventIdInput): string {
  const canonical = JSON.stringify([
    event.triggerEvent,
    event.uid,
    event.createdAt,
    event.startTime,
  ])
  const digest = createHash('sha256').update(canonical).digest('hex').slice(0, 32)
  return `rexiai:calcom:${digest}`
}

export function toBookingRecord(input: {
  event: NormalizedCalEvent
  eventId: string
  now: Date
  kind: 'calcom' | 'reconciliation'
}): BookingEventRecord {
  const { event, eventId, now, kind } = input
  return {
    eventId,
    kind,
    brand: 'rexiai',
    payload: event.rawPayload,
    triggerEvent: event.triggerEvent,
    bookingUid: event.uid,
    startTime: event.startTime,
    sourceCreatedAt: event.createdAt,
    attendeeEmail: event.attendeeEmail,
    attendeePhone: '',
    now,
  }
}
