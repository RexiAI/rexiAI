import type { BookingEventRecord } from './store.js'
import type {
  BookingResolution,
  BookingStateRow,
  BookingStatus,
  CalTrigger,
  NewOutboxJob,
} from './types.js'

export interface BookingPlan {
  resolution: BookingResolution
  nextState: BookingStateRow | null
  jobs: NewOutboxJob[]
}

interface PlanContext {
  state: BookingStateRow | null
  event: BookingEventRecord
  trigger: CalTrigger
  now: Date
}

const TRIGGER_STATUS: Record<CalTrigger, BookingStatus> = {
  BOOKING_CREATED: 'scheduled',
  BOOKING_RESCHEDULED: 'rescheduled',
  BOOKING_CANCELLED: 'cancelled',
}

function ignored(resolution: BookingResolution): BookingPlan {
  return { resolution, nextState: null, jobs: [] }
}

function applyState(ctx: PlanContext, status: BookingStatus): BookingStateRow {
  const { event, now } = ctx
  return {
    bookingUid: event.bookingUid,
    status,
    version: event.sourceCreatedAt,
    latestEventId: event.eventId,
    startTime: event.startTime,
    updatedAt: now.toISOString(),
  }
}

function bookingJob(ctx: PlanContext, status: BookingStatus): NewOutboxJob {
  const { event, trigger } = ctx
  const payload = {
    event_id: event.eventId,
    booking_uid: event.bookingUid,
    email: event.attendeeEmail,
    status,
    trigger_event: trigger,
    start_time: event.startTime,
    source_created_at: event.sourceCreatedAt,
    booking_event_key: `${trigger}:${event.bookingUid}:${event.startTime}`,
  }
  return {
    eventId: event.eventId,
    eventType: 'crm.booking',
    aggregateType: 'booking',
    aggregateId: event.bookingUid,
    payload,
  }
}

function scheduleJob(ctx: PlanContext): NewOutboxJob {
  const { event } = ctx
  const payload = {
    event_id: event.eventId,
    email: event.attendeeEmail,
    phone: event.attendeePhone,
    fbp: '',
    fbc: '',
    event_source_url: '',
    event_time: Math.floor(Date.parse(event.sourceCreatedAt) / 1000),
  }
  return {
    eventId: event.eventId,
    eventType: 'meta.schedule',
    aggregateType: 'booking',
    aggregateId: event.bookingUid,
    payload,
  }
}

function jobsFor(ctx: PlanContext, status: BookingStatus): NewOutboxJob[] {
  if (status === 'cancelled') return [bookingJob(ctx, status)]
  return [scheduleJob(ctx), bookingJob(ctx, status)]
}

function appliedPlan(ctx: PlanContext, status: BookingStatus): BookingPlan {
  return { resolution: 'applied', nextState: applyState(ctx, status), jobs: jobsFor(ctx, status) }
}

function equalVersionPlan(ctx: PlanContext): BookingPlan {
  if (ctx.trigger === 'BOOKING_CANCELLED' && ctx.state?.status !== 'cancelled') {
    return appliedPlan(ctx, 'cancelled')
  }
  return ignored('conflict')
}

function newerPlan(ctx: PlanContext): BookingPlan {
  if (isCancelledState(ctx)) return ignored('conflict')
  if (ctx.trigger === 'BOOKING_CANCELLED') return appliedPlan(ctx, 'cancelled')
  if (ctx.trigger === 'BOOKING_RESCHEDULED') return appliedPlan(ctx, 'rescheduled')
  return ignored('conflict')
}

function isCancelledState(ctx: PlanContext): boolean {
  return ctx.state !== null && ctx.state.status === 'cancelled'
}

function existingPlan(ctx: PlanContext): BookingPlan {
  const incomingMs = Date.parse(ctx.event.sourceCreatedAt)
  const version = ctx.state === null ? '' : ctx.state.version
  if (isCancelledState(ctx) && ctx.trigger !== 'BOOKING_CANCELLED') {
    return ignored('ignored_after_cancel')
  }
  if (incomingMs < Date.parse(version)) return ignored('ignored_stale')
  if (incomingMs === Date.parse(version)) return equalVersionPlan(ctx)
  return newerPlan(ctx)
}

export function planBookingTransition(input: {
  state: BookingStateRow | null
  event: BookingEventRecord
  now: Date
}): BookingPlan {
  const ctx: PlanContext = {
    state: input.state,
    event: input.event,
    trigger: input.event.triggerEvent as CalTrigger,
    now: input.now,
  }
  return ctx.state ? existingPlan(ctx) : appliedPlan(ctx, TRIGGER_STATUS[ctx.trigger])
}
