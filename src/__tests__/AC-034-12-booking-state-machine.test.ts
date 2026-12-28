import { describe, expect, it } from 'vitest'

import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'

import { bookingEvent } from './deliveryTestKit'

const T1 = '2029-12-01T10:00:00.000Z'
const T2 = '2029-12-02T10:00:00.000Z'
const T3 = '2029-12-03T10:00:00.000Z'
const S1 = '2030-01-15T10:00:00.000Z'
const S2 = '2030-01-16T10:00:00.000Z'

function jobTopics(jobs: Array<{ eventType: string }>): string[] {
  return jobs.map((job) => job.eventType).sort()
}

describe('AC-034 Task 12 — booking state machine and out-of-order convergence', () => {
  it('AC-034-64: a new BOOKING_CREATED creates a scheduled booking', async () => {
    const store = createMemoryDeliveryStore()
    const event = bookingEvent({ triggerEvent: 'BOOKING_CREATED', createdAt: T1, startTime: S1 })

    const result = await store.applyBookingEvent(event)

    expect(result).toMatchObject({ duplicate: false, applied: true, resolution: 'applied' })
    const state = await store.getBookingState('B1')
    expect(state).toMatchObject({
      status: 'scheduled',
      version: T1,
      startTime: S1,
      latestEventId: event.eventId,
    })
    const transitions = await store.listBookingTransitions('B1')
    expect(transitions).toHaveLength(1)
    expect(transitions[0].resolution).toBe('applied')
    const jobs = (await store.getEventWithJobs(event.eventId))?.jobs ?? []
    expect(jobTopics(jobs)).toEqual(['crm.booking', 'meta.schedule'])
    const schedule = jobs.find((job) => job.eventType === 'meta.schedule')
    expect(schedule?.payload.event_id).toBe(event.eventId)
  })

  it('AC-034-65: a first BOOKING_RESCHEDULED still converges to rescheduled', async () => {
    const store = createMemoryDeliveryStore()
    const event = bookingEvent({
      triggerEvent: 'BOOKING_RESCHEDULED',
      createdAt: T1,
      startTime: S2,
    })

    const result = await store.applyBookingEvent(event)

    expect(result.resolution).toBe('applied')
    const state = await store.getBookingState('B1')
    expect(state).toMatchObject({ status: 'rescheduled', startTime: S2 })
    expect((await store.listBookingTransitions('B1'))[0].resolution).toBe('applied')
    const jobs = (await store.getEventWithJobs(event.eventId))?.jobs ?? []
    expect(jobTopics(jobs)).toEqual(['crm.booking', 'meta.schedule'])
  })

  it('AC-034-66: a cancellation emits CRM work and no negative Schedule', async () => {
    const store = createMemoryDeliveryStore()
    const event = bookingEvent({
      triggerEvent: 'BOOKING_CANCELLED',
      createdAt: T1,
      startTime: S1,
    })

    await store.applyBookingEvent(event)

    expect((await store.getBookingState('B1'))?.status).toBe('cancelled')
    expect((await store.listBookingTransitions('B1'))[0].resolution).toBe('applied')
    const jobs = (await store.getEventWithJobs(event.eventId))?.jobs ?? []
    expect(jobTopics(jobs)).toEqual(['crm.booking'])
    expect(jobs[0].payload.status).toBe('cancelled')
  })

  it('AC-034-67: an old BOOKING_CREATED cannot resurrect a cancelled booking', async () => {
    const store = createMemoryDeliveryStore()
    await store.applyBookingEvent(
      bookingEvent({ triggerEvent: 'BOOKING_CREATED', createdAt: T1, startTime: S1 })
    )
    const cancelled = bookingEvent({
      triggerEvent: 'BOOKING_CANCELLED',
      createdAt: T2,
      startTime: S1,
    })
    await store.applyBookingEvent(cancelled)

    const staleCreated = bookingEvent({
      triggerEvent: 'BOOKING_CREATED',
      createdAt: '2029-11-30T10:00:00.000Z',
      startTime: S1,
    })
    const result = await store.applyBookingEvent(staleCreated)

    expect(result.resolution).toBe('ignored_after_cancel')
    const state = await store.getBookingState('B1')
    expect(state?.status).toBe('cancelled')
    expect(state?.latestEventId).toBe(cancelled.eventId)
    expect(await store.getEventWithJobs(staleCreated.eventId)).toBeTruthy()
    const jobs = (await store.getEventWithJobs(staleCreated.eventId))?.jobs ?? []
    expect(jobs).toEqual([])
    const resolutions = (await store.listBookingTransitions('B1')).map((row) => row.resolution)
    expect(resolutions).toEqual(['applied', 'applied', 'ignored_after_cancel'])
  })

  it('AC-034-68: older events are recorded as stale and ignored', async () => {
    const store = createMemoryDeliveryStore()
    await store.applyBookingEvent(
      bookingEvent({ triggerEvent: 'BOOKING_CREATED', createdAt: T2, startTime: S1 })
    )
    const older = bookingEvent({
      triggerEvent: 'BOOKING_CANCELLED',
      eventId: 'rexiai:calcom:older-event',
      createdAt: T1,
      startTime: S1,
    })

    const result = await store.applyBookingEvent(older)

    expect(result.resolution).toBe('ignored_stale')
    const state = await store.getBookingState('B1')
    expect(state).toMatchObject({ status: 'scheduled', version: T2, startTime: S1 })
    expect((await store.getEventWithJobs(older.eventId))?.jobs).toEqual([])
    const last = (await store.listBookingTransitions('B1')).at(-1)
    expect(last?.resolution).toBe('ignored_stale')
  })

  it('AC-034-69: reschedule updates state, preserves history and emits one new Schedule', async () => {
    const store = createMemoryDeliveryStore()
    await store.applyBookingEvent(
      bookingEvent({ triggerEvent: 'BOOKING_CREATED', createdAt: T1, startTime: S1 })
    )
    const reschedule = bookingEvent({
      triggerEvent: 'BOOKING_RESCHEDULED',
      createdAt: T2,
      startTime: S2,
    })

    const result = await store.applyBookingEvent(reschedule)

    expect(result.resolution).toBe('applied')
    const state = await store.getBookingState('B1')
    expect(state).toMatchObject({
      status: 'rescheduled',
      version: T2,
      startTime: S2,
      latestEventId: reschedule.eventId,
    })
    const transitions = await store.listBookingTransitions('B1')
    expect(transitions.map((row) => row.startTime)).toEqual([S1, S2])
    expect(transitions[1].resolution).toBe('applied')
    const jobs = (await store.getEventWithJobs(reschedule.eventId))?.jobs ?? []
    expect(jobTopics(jobs)).toEqual(['crm.booking', 'meta.schedule'])
    const schedule = jobs.filter((job) => job.eventType === 'meta.schedule')
    expect(schedule).toHaveLength(1)
    expect(schedule[0].payload.event_id).toBe(reschedule.eventId)
    const crmBooking = jobs.find((job) => job.eventType === 'crm.booking')
    expect(crmBooking?.payload).toMatchObject({ status: 'rescheduled', start_time: S2 })
  })

  it('AC-034-70: duplicates and invalid transitions do not add Schedule jobs', async () => {
    const store = createMemoryDeliveryStore()
    await store.applyBookingEvent(
      bookingEvent({ triggerEvent: 'BOOKING_CREATED', createdAt: T1, startTime: S1 })
    )
    const reschedule = bookingEvent({
      triggerEvent: 'BOOKING_RESCHEDULED',
      createdAt: T2,
      startTime: S2,
    })
    await store.applyBookingEvent(reschedule)

    const duplicate = await store.applyBookingEvent(reschedule)
    expect(duplicate.duplicate).toBe(true)
    expect((await store.getEventWithJobs(reschedule.eventId))?.jobs).toHaveLength(2)
    expect(await store.listBookingTransitions('B1')).toHaveLength(2)

    const newerCreated = bookingEvent({
      triggerEvent: 'BOOKING_CREATED',
      eventId: 'rexiai:calcom:newer-created',
      createdAt: T3,
      startTime: S1,
    })
    const conflict = await store.applyBookingEvent(newerCreated)
    expect(conflict.resolution).toBe('conflict')
    expect((await store.getEventWithJobs(newerCreated.eventId))?.jobs).toEqual([])

    const secondReschedule = bookingEvent({
      triggerEvent: 'BOOKING_RESCHEDULED',
      eventId: 'rexiai:calcom:second-reschedule',
      createdAt: '2029-12-04T10:00:00.000Z',
      startTime: '2030-01-17T10:00:00.000Z',
    })
    await store.applyBookingEvent(secondReschedule)
    const jobs = (await store.getEventWithJobs(secondReschedule.eventId))?.jobs ?? []
    expect(jobTopics(jobs)).toEqual(['crm.booking', 'meta.schedule'])
    expect(jobs.find((job) => job.eventType === 'meta.schedule')?.payload.event_id).toBe(
      secondReschedule.eventId
    )
  })

  it('AC-034-71: equal-version conflicts resolve cancellation first', async () => {
    const store = createMemoryDeliveryStore()
    await store.applyBookingEvent(
      bookingEvent({ triggerEvent: 'BOOKING_CREATED', createdAt: T1, startTime: S1 })
    )
    const cancelled = bookingEvent({
      triggerEvent: 'BOOKING_CANCELLED',
      eventId: 'rexiai:calcom:cancel-equal',
      createdAt: T1,
      startTime: S1,
    })

    const result = await store.applyBookingEvent(cancelled)

    expect(result.resolution).toBe('applied')
    expect((await store.getBookingState('B1'))?.status).toBe('cancelled')
    const jobs = (await store.getEventWithJobs(cancelled.eventId))?.jobs ?? []
    expect(jobTopics(jobs)).toEqual(['crm.booking'])

    const otherStore = createMemoryDeliveryStore()
    await otherStore.applyBookingEvent(
      bookingEvent({ triggerEvent: 'BOOKING_CREATED', createdAt: T1, startTime: S1 })
    )
    const conflict = bookingEvent({
      triggerEvent: 'BOOKING_RESCHEDULED',
      eventId: 'rexiai:calcom:equal-conflict',
      createdAt: T1,
      startTime: S2,
    })
    const conflictResult = await otherStore.applyBookingEvent(conflict)
    expect(conflictResult.resolution).toBe('conflict')
    expect((await otherStore.getBookingState('B1'))?.status).toBe('scheduled')
    expect((await otherStore.getEventWithJobs(conflict.eventId))?.jobs).toEqual([])
  })
})
