import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  reconcileBookings,
  reconciliationEventId,
  type CalendarReconcileConfig,
} from '../../api/_lib/delivery/calReconciliation'
import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import type { ApiRequest } from '../../api/_lib/httpTypes'
import { handleReconcileCron } from '../../api/cron/reconcile'

import { bookingEvent, createMockRes, NOW, secondsAfter, seedJob } from './deliveryTestKit'

const SECRET = 'cron-test-secret'
const CONFIG: CalendarReconcileConfig = {
  baseUrl: 'https://cal.example',
  apiKey: 'cal_test_key',
}
const START = '2030-01-15T10:00:00.000Z'
const START2 = '2030-01-16T10:00:00.000Z'
const T1 = '2029-12-01T10:00:00.000Z'

function remoteBooking(overrides: Record<string, unknown> = {}) {
  return {
    id: 'B1',
    title: 'Demo',
    start: START,
    end: '2030-01-15T10:30:00.000Z',
    status: 'accepted',
    attendees: [{ name: 'Ana', email: 'ana@acme.es' }],
    ...overrides,
  }
}

function calFetch(data: unknown, ok = true, status = 200) {
  return vi.fn(async () => ({
    ok,
    status,
    json: async () => ({ status: 'success', data }),
    text: async () => JSON.stringify(data),
  })) as unknown as typeof fetch
}

async function reconcileWith(
  store: ReturnType<typeof createMemoryDeliveryStore>,
  deps: { alert?: (notice: unknown) => void } = {}
) {
  const out = createMockRes()
  await handleReconcileCron(getRequest(`Bearer ${SECRET}`), out.res, {
    store,
    calendarConfig: CONFIG,
    fetchImpl: calFetch([]),
    now: NOW,
    alert: deps.alert,
  })
  return out
}

async function exhaustedStore() {
  const exhausted = createMemoryDeliveryStore()
  const doomed = await seedJob(exhausted)
  for (let i = 0; i < 4; i += 1) {
    await exhausted.markFailed({
      jobId: doomed.jobId,
      now: NOW,
      errorCode: 'HTTP_500',
      availableAt: secondsAfter(-1000),
    })
  }
  await exhausted.claimBatch({
    now: secondsAfter(-61),
    workerId: 'w1',
    limit: 20,
    leaseSeconds: 60,
    maxAttempts: 5,
  })
  return { exhausted, doomed }
}

function getRequest(authorization?: string, method = 'GET'): ApiRequest {
  const headers: Record<string, string> = {}
  if (authorization !== undefined) headers['Authorization'] = authorization
  return { method, headers }
}

describe('AC-034 Task 13 — Cal.com reconciliation sweep and stuck-outbox recovery', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('AC-034-72: reconciliation enqueues a missing remote booking once', async () => {
    const store = createMemoryDeliveryStore()
    const fetchImpl = calFetch([remoteBooking()])

    const first = await reconcileBookings({ store, config: CONFIG, fetchImpl, now: NOW })

    expect(first).toEqual({ ok: true, reconciled: 1, enqueued: 2 })
    const eventId = reconciliationEventId({
      uid: 'B1',
      status: 'accepted',
      start: START,
      trigger: 'BOOKING_CREATED',
    })
    const event = await store.getEventWithJobs(eventId)
    expect(event?.event).toMatchObject({
      kind: 'reconciliation',
      sourceCreatedAt: NOW.toISOString(),
    })
    expect(event?.jobs.map((job) => job.eventType).sort()).toEqual(['crm.booking', 'meta.schedule'])
    expect((await store.getBookingState('B1'))?.status).toBe('scheduled')
    expect(await store.listBookingTransitions('B1')).toHaveLength(1)

    const second = await reconcileBookings({ store, config: CONFIG, fetchImpl, now: NOW })
    expect(second).toEqual({ ok: true, reconciled: 0, enqueued: 0 })
    expect(await store.listBookingTransitions('B1')).toHaveLength(1)
    expect((await store.getEventWithJobs(eventId))?.jobs).toHaveLength(2)
  })

  it('AC-034-73: reconciliation corrects status and start-time mismatches', async () => {
    const cancelledStore = createMemoryDeliveryStore()
    await cancelledStore.applyBookingEvent(
      bookingEvent({ triggerEvent: 'BOOKING_CREATED', uid: 'B2', createdAt: T1, startTime: START })
    )
    const cancelled = await reconcileBookings({
      store: cancelledStore,
      config: CONFIG,
      fetchImpl: calFetch([remoteBooking({ id: 'B2', status: 'cancelled' })]),
      now: NOW,
    })
    expect(cancelled).toEqual({ ok: true, reconciled: 1, enqueued: 1 })
    expect((await cancelledStore.getBookingState('B2'))?.status).toBe('cancelled')

    const movedStore = createMemoryDeliveryStore()
    await movedStore.applyBookingEvent(
      bookingEvent({ triggerEvent: 'BOOKING_CREATED', uid: 'B3', createdAt: T1, startTime: START })
    )
    const moved = await reconcileBookings({
      store: movedStore,
      config: CONFIG,
      fetchImpl: calFetch([remoteBooking({ id: 'B3', start: START2 })]),
      now: NOW,
    })
    expect(moved).toEqual({ ok: true, reconciled: 1, enqueued: 2 })
    const movedState = await movedStore.getBookingState('B3')
    expect(movedState).toMatchObject({ status: 'rescheduled', startTime: START2 })

    const matchingStore = createMemoryDeliveryStore()
    await matchingStore.applyBookingEvent(
      bookingEvent({ triggerEvent: 'BOOKING_CREATED', uid: 'B4', createdAt: T1, startTime: START })
    )
    const matching = await reconcileBookings({
      store: matchingStore,
      config: CONFIG,
      fetchImpl: calFetch([remoteBooking({ id: 'B4' })]),
      now: NOW,
    })
    expect(matching).toEqual({ ok: true, reconciled: 0, enqueued: 0 })
    expect(await matchingStore.listBookingTransitions('B4')).toHaveLength(1)
  })

  it('AC-034-74: reconciliation config and upstream failures change nothing', async () => {
    process.env.CRON_SECRET = SECRET
    delete process.env.CALDIY_API_URL
    delete process.env.CALDIY_API_KEY
    const store = createMemoryDeliveryStore()
    const seeded = await seedJob(store)

    const unconfigured = createMockRes()
    await handleReconcileCron(getRequest(`Bearer ${SECRET}`), unconfigured.res, {
      store,
      now: NOW,
    })
    expect(unconfigured.captured.status).toBe(503)
    expect(unconfigured.captured.body).toMatchObject({
      error: { code: 'CALENDAR_NOT_CONFIGURED' },
    })
    expect(await store.getBookingState('B1')).toBeNull()

    const failing = createMockRes()
    await handleReconcileCron(getRequest(`Bearer ${SECRET}`), failing.res, {
      store,
      calendarConfig: CONFIG,
      fetchImpl: calFetch('boom', false, 500),
      now: NOW,
    })
    expect(failing.captured.status).toBe(502)
    expect(failing.captured.body).toMatchObject({
      error: { code: 'CALENDAR_UPSTREAM_ERROR' },
    })

    const malformed = createMockRes()
    await handleReconcileCron(getRequest(`Bearer ${SECRET}`), malformed.res, {
      store,
      calendarConfig: CONFIG,
      fetchImpl: calFetch('not-an-array'),
      now: NOW,
    })
    expect(malformed.captured.status).toBe(502)
    expect(malformed.captured.body).toMatchObject({
      error: { code: 'CALENDAR_UPSTREAM_ERROR' },
    })
    expect(await store.getBookingState('B1')).toBeNull()
    expect((await store.getEventWithJobs(seeded.eventId))?.jobs[0].status).toBe('pending')
  })

  it('AC-034-75: expired leases return to claimable path and dead-letter at MAX_ATTEMPTS', async () => {
    process.env.CRON_SECRET = SECRET
    const store = createMemoryDeliveryStore()
    const seeded = await seedJob(store)
    await store.claimBatch({
      now: secondsAfter(-120),
      workerId: 'w1',
      limit: 20,
      leaseSeconds: 60,
      maxAttempts: 5,
    })

    const summary = await reconcileWith(store)
    expect(summary.captured.status).toBe(200)
    expect(summary.captured.body).toEqual({ reconciled: 0, enqueued: 0, released: 1 })
    const releasedJob = (await store.getEventWithJobs(seeded.eventId))?.jobs[0]
    expect(releasedJob).toMatchObject({ status: 'pending', attempts: 1 })
    expect(Date.parse(releasedJob?.availableAt ?? '')).toBeGreaterThan(NOW.getTime())

    const second = await exhaustedStore()
    const alert = vi.fn()
    const exhaustedSummary = await reconcileWith(second.exhausted, { alert })
    expect(exhaustedSummary.captured.body).toEqual({
      reconciled: 0,
      enqueued: 0,
      released: 1,
    })
    const deadJob = (await second.exhausted.getEventWithJobs(second.doomed.eventId))?.jobs[0]
    expect(deadJob?.status).toBe('dead_letter')
    expect(alert).toHaveBeenCalledTimes(1)
  })

  it('AC-034-76: reconcile endpoint is guarded and declared as a cron', async () => {
    delete process.env.CRON_SECRET
    const store = createMemoryDeliveryStore()
    const unconfigured = createMockRes()
    await handleReconcileCron(getRequest(`Bearer ${SECRET}`), unconfigured.res, {
      store,
      calendarConfig: CONFIG,
      now: NOW,
    })
    expect(unconfigured.captured.status).toBe(503)
    expect(unconfigured.captured.body).toMatchObject({ error: { code: 'CRON_NOT_CONFIGURED' } })

    process.env.CRON_SECRET = SECRET
    for (const authorization of [undefined, 'Bearer wrong']) {
      const unauthorized = createMockRes()
      await handleReconcileCron(getRequest(authorization), unauthorized.res, {
        store,
        calendarConfig: CONFIG,
        now: NOW,
      })
      expect(unauthorized.captured.status).toBe(401)
      expect(unauthorized.captured.body).toMatchObject({ error: { code: 'UNAUTHORIZED' } })
    }

    const wrongMethod = createMockRes()
    await handleReconcileCron(getRequest(`Bearer ${SECRET}`, 'POST'), wrongMethod.res, {
      store,
      calendarConfig: CONFIG,
      now: NOW,
    })
    expect(wrongMethod.captured.status).toBe(405)

    const ok = createMockRes()
    await handleReconcileCron(getRequest(`Bearer ${SECRET}`), ok.res, {
      store,
      calendarConfig: CONFIG,
      fetchImpl: calFetch([remoteBooking({ id: 'B9' })]),
      now: NOW,
    })
    expect(ok.captured.status).toBe(200)
    expect(ok.captured.body).toEqual({ reconciled: 1, enqueued: 2, released: 0 })
    expect(JSON.stringify(ok.captured.body)).not.toContain('ana@acme.es')

    const vercel = JSON.parse(readFileSync(resolve(process.cwd(), 'vercel.json'), 'utf8')) as {
      crons?: Array<{ path: string; schedule: string }>
    }
    expect(vercel.crons ?? []).toEqual([])
    const readme = readFileSync(resolve(process.cwd(), 'README.md'), 'utf8')
    expect(readme).toContain('/api/cron/reconcile')
  })
})
