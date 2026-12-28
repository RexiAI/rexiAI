import { createHash } from 'node:crypto'

import type { BookingRange } from '../admin/bookingsRange.js'
import { fetchCalDiyBookings, type BookingItem, type CalDiyConfig } from '../admin/caldiyClient.js'
import { envValue } from '../admin/env.js'

import type { BookingEventRecord, DeliveryStore } from './store.js'
import type { BookingStateRow, CalTrigger } from './types.js'

const DAY_MS = 24 * 60 * 60 * 1000
const WINDOW_PAST_DAYS = 7
const WINDOW_FUTURE_DAYS = 30

export type CalendarReconcileConfig = CalDiyConfig

export function readCalendarReconcileConfig(): CalendarReconcileConfig | null {
  const baseUrl = envValue('CALDIY_API_URL')
  const apiKey = envValue('CALDIY_API_KEY')
  if (!baseUrl || !apiKey) return null
  return { baseUrl, apiKey }
}

interface SyntheticPlan {
  trigger: CalTrigger
  startTime: string
}

function initialTrigger(remote: BookingItem): CalTrigger {
  return remote.status === 'cancelled' ? 'BOOKING_CANCELLED' : 'BOOKING_CREATED'
}

function syntheticTrigger(
  local: BookingStateRow | null,
  remote: BookingItem
): SyntheticPlan | null {
  if (!local) return { trigger: initialTrigger(remote), startTime: remote.start }
  if (local.status === 'cancelled') return null
  if (remote.status === 'cancelled') {
    return { trigger: 'BOOKING_CANCELLED', startTime: local.startTime }
  }
  if (Date.parse(local.startTime) !== Date.parse(remote.start)) {
    return { trigger: 'BOOKING_RESCHEDULED', startTime: remote.start }
  }
  return null
}

export function reconciliationEventId(input: {
  uid: string
  status: string
  start: string
  trigger: CalTrigger
}): string {
  const canonical = JSON.stringify([input.uid, input.status, input.start, input.trigger])
  const digest = createHash('sha256').update(canonical).digest('hex').slice(0, 32)
  return `rexiai:reconcile:${digest}`
}

function reconciliationRecord(args: {
  remote: BookingItem
  plan: SyntheticPlan
  eventId: string
  now: Date
}): BookingEventRecord {
  const { remote, plan, eventId, now } = args
  const payload = {
    uid: remote.id,
    status: remote.status,
    start: remote.start,
    end: remote.end,
    title: remote.title,
  }
  return {
    eventId,
    kind: 'reconciliation',
    brand: 'rexiai',
    payload,
    triggerEvent: plan.trigger,
    bookingUid: remote.id,
    startTime: plan.startTime,
    sourceCreatedAt: now.toISOString(),
    attendeeEmail: remote.attendeeEmail,
    attendeePhone: '',
    now,
  }
}

function windowRange(now: Date): BookingRange {
  const startMs = now.getTime() - WINDOW_PAST_DAYS * DAY_MS
  const endMs = now.getTime() + WINDOW_FUTURE_DAYS * DAY_MS
  const from = new Date(startMs).toISOString()
  const to = new Date(endMs).toISOString()
  return { from, to, startMs, endMs }
}

export interface ReconcileInput {
  store: DeliveryStore
  config: CalendarReconcileConfig
  fetchImpl?: typeof fetch
  now: Date
}

export type ReconcileResult =
  { ok: true; reconciled: number; enqueued: number } | { ok: false; error: 'upstream_error' }

async function countJobs(input: ReconcileInput, eventId: string): Promise<number> {
  const stored = await input.store.getEventWithJobs(eventId)
  return stored ? stored.jobs.length : 0
}

async function reconcileOne(
  input: ReconcileInput,
  remote: BookingItem
): Promise<{ reconciled: number; enqueued: number }> {
  if (!remote.id || !remote.start) return { reconciled: 0, enqueued: 0 }
  const local = await input.store.getBookingState(remote.id)
  const plan = syntheticTrigger(local, remote)
  if (!plan) return { reconciled: 0, enqueued: 0 }
  const eventId = reconciliationEventId({
    uid: remote.id,
    status: remote.status,
    start: remote.start,
    trigger: plan.trigger,
  })
  const result = await input.store.applyBookingEvent(
    reconciliationRecord({ remote, plan, eventId, now: input.now })
  )
  if (result.duplicate) return { reconciled: 0, enqueued: 0 }
  return { reconciled: 1, enqueued: await countJobs(input, eventId) }
}

export async function reconcileBookings(input: ReconcileInput): Promise<ReconcileResult> {
  const bookings = await fetchCalDiyBookings({
    config: input.config,
    range: windowRange(input.now),
    fetchImpl: input.fetchImpl ?? fetch,
  })
  if (bookings === null) return { ok: false, error: 'upstream_error' }
  let reconciled = 0
  let enqueued = 0
  for (const remote of bookings) {
    const outcome = await reconcileOne(input, remote)
    reconciled += outcome.reconciled
    enqueued += outcome.enqueued
  }
  return { ok: true, reconciled, enqueued }
}
