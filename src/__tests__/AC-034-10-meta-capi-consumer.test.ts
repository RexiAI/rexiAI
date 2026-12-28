import { createHash } from 'node:crypto'

import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  buildMetaCapiBody,
  createMetaCapiConsumers,
} from '../../api/_lib/delivery/consumers/metaCapi'
import { createMemoryDedupStore } from '../../api/_lib/delivery/dedupStore'
import { buildQuizJobs } from '../../api/_lib/delivery/ingestQuiz'
import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import type { OutboxJobRow, OutboxTopic } from '../../api/_lib/delivery/types'

import { EVENT_ID, NOW, quizLead } from './deliveryTestKit'

const PIXEL = '997407506556234'
const TOKEN = 'capi_test_token'

interface Recorded {
  url: string
  body: Record<string, unknown>
}

function job(
  eventType: OutboxTopic,
  payload: Record<string, unknown>,
  eventId = EVENT_ID
): OutboxJobRow {
  return {
    id: 'job-1',
    eventId,
    eventType,
    payload: { event_id: eventId, ...payload },
    aggregateType: 'quiz_submission',
    aggregateId: eventId,
    createdAt: '2029-01-01T00:00:00.000Z',
    publishedAt: null,
    status: 'leased',
    attempts: 0,
    availableAt: '2029-01-01T00:00:00.000Z',
    leasedUntil: null,
    leaseOwner: 'w1',
    lastError: null,
    deadLetterAt: null,
    sentAt: null,
  }
}

function capiPayload(overrides: Record<string, unknown> = {}) {
  return {
    event_id: EVENT_ID,
    event_time: 1700000000,
    email: 'User@Example.com',
    phone: '+34 600-123-456',
    fbp: 'fb.1.1700000000.42',
    fbc: 'fb.1.1700000000.click123',
    event_source_url: 'https://www.rexi-ai.com/quiz',
    ...overrides,
  }
}

function jsonResponse(body: unknown, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
    text: async () => JSON.stringify(body),
  }
}

function fakeCapi(responses: Array<unknown>) {
  const queue = [...responses]
  const calls: Recorded[] = []
  const impl = vi.fn(async (url: string, init: { body: string }) => {
    calls.push({ url, body: JSON.parse(init.body) as Record<string, unknown> })
    const next = queue.shift()
    if (next instanceof Error) throw next
    return next ?? jsonResponse({})
  })
  return { fetchImpl: impl as unknown as typeof fetch, calls }
}

function configure() {
  process.env.META_CAPI_TOKEN = TOKEN
  process.env.META_PIXEL_ID = PIXEL
}

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

type EventShape = { event_name: string; event_id: string }

function firstEvent(body: Record<string, unknown>): EventShape {
  return (body.data as EventShape[])[0]
}

describe('AC-034 Task 10 — Meta CAPI consumers', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('AC-034-53: meta.complete sends CompleteRegistration with a deterministic event_id', async () => {
    configure()
    const dedupStore = createMemoryDedupStore()
    const { fetchImpl, calls } = fakeCapi([jsonResponse({}, 500), jsonResponse({}, 200)])
    const consumers = createMetaCapiConsumers({ dedupStore, fetchImpl })
    const metaJob = job('meta.complete', capiPayload())

    const first = await consumers['meta.complete']!(metaJob)
    expect(first).toEqual({ ok: false, classification: 'transient', code: 'HTTP_500' })
    const second = await consumers['meta.complete']!(metaJob)
    expect(second).toEqual({ ok: true })

    expect(calls).toHaveLength(2)
    expect(firstEvent(calls[0].body)).toMatchObject({
      event_name: 'CompleteRegistration',
      event_id: EVENT_ID,
    })
    expect(firstEvent(calls[1].body)).toMatchObject({
      event_name: 'CompleteRegistration',
      event_id: EVENT_ID,
    })
    expect(calls[0].url).toContain(`/${PIXEL}/events`)
  })

  it('AC-034-54: meta.lead sends Lead only for qualified leads', async () => {
    configure()
    const qualifiedTopics = buildQuizJobs(quizLead({ encaja: true }), EVENT_ID).map(
      (item) => item.eventType
    )
    const nonQualifiedTopics = buildQuizJobs(quizLead({ encaja: false }), EVENT_ID).map(
      (item) => item.eventType
    )
    expect(qualifiedTopics).toContain('meta.lead')
    expect(nonQualifiedTopics).not.toContain('meta.lead')

    const { fetchImpl, calls } = fakeCapi([jsonResponse({})])
    const consumers = createMetaCapiConsumers({
      dedupStore: createMemoryDedupStore(),
      fetchImpl,
    })
    const outcome = await consumers['meta.lead']!(job('meta.lead', capiPayload()))

    expect(outcome).toEqual({ ok: true })
    expect(firstEvent(calls[0].body)).toMatchObject({
      event_name: 'Lead',
      event_id: EVENT_ID,
    })
  })

  it('AC-034-55: meta.schedule uses the applied booking version event_id; cancellation emits none', async () => {
    configure()
    const store = createMemoryDeliveryStore()
    const base = {
      kind: 'calcom' as const,
      brand: 'rexiai',
      payload: {},
      bookingUid: 'B1',
      attendeeEmail: 'ana@acme.es',
      attendeePhone: '',
      now: NOW,
    }
    const created = await store.applyBookingEvent({
      ...base,
      eventId: 'rexiai:calcom:v1',
      triggerEvent: 'BOOKING_CREATED',
      startTime: '2030-02-01T10:00:00.000Z',
      sourceCreatedAt: '2029-12-01T10:00:00.000Z',
    })
    expect(created.resolution).toBe('applied')
    const rescheduled = await store.applyBookingEvent({
      ...base,
      eventId: 'rexiai:calcom:v2',
      triggerEvent: 'BOOKING_RESCHEDULED',
      startTime: '2030-02-02T10:00:00.000Z',
      sourceCreatedAt: '2029-12-02T10:00:00.000Z',
    })
    expect(rescheduled.resolution).toBe('applied')

    const scheduleJob = (await store.getEventWithJobs('rexiai:calcom:v2'))?.jobs.find(
      (item) => item.eventType === 'meta.schedule'
    )
    expect(scheduleJob?.payload.event_id).toBe('rexiai:calcom:v2')

    const { fetchImpl, calls } = fakeCapi([jsonResponse({})])
    const consumers = createMetaCapiConsumers({
      dedupStore: createMemoryDedupStore(),
      fetchImpl,
    })
    await consumers['meta.schedule']!(scheduleJob as OutboxJobRow)
    expect(firstEvent(calls[0].body)).toMatchObject({
      event_name: 'Schedule',
      event_id: 'rexiai:calcom:v2',
    })

    const cancelled = await store.applyBookingEvent({
      ...base,
      eventId: 'rexiai:calcom:v3',
      triggerEvent: 'BOOKING_CANCELLED',
      startTime: '2030-02-02T10:00:00.000Z',
      sourceCreatedAt: '2029-12-03T10:00:00.000Z',
    })
    expect(cancelled.resolution).toBe('applied')
    const cancelledJobs = (await store.getEventWithJobs('rexiai:calcom:v3'))?.jobs ?? []
    expect(cancelledJobs.map((item) => item.eventType)).toEqual(['crm.booking'])
  })

  it('AC-034-56: user data is hashed and tracking fields are carried', async () => {
    configure()
    const { fetchImpl, calls } = fakeCapi([jsonResponse({})])
    const consumers = createMetaCapiConsumers({
      dedupStore: createMemoryDedupStore(),
      fetchImpl,
    })

    await consumers['meta.complete']!(job('meta.complete', capiPayload()))

    const serialized = JSON.stringify(calls[0].body)
    expect(serialized).not.toContain('User@Example.com')
    expect(serialized).not.toContain('+34 600-123-456')
    const event = (calls[0].body.data as Array<Record<string, unknown>>)[0]
    expect(event.action_source).toBe('website')
    expect(event.event_time).toBe(1700000000)
    expect(event.event_source_url).toBe('https://www.rexi-ai.com/quiz')
    expect(event.user_data).toEqual({
      em: [sha256('user@example.com')],
      ph: [sha256('34600123456')],
      fbp: 'fb.1.1700000000.42',
      fbc: 'fb.1.1700000000.click123',
    })
    expect(buildMetaCapiBody('Lead', { event_id: 'E' }).data).toBeDefined()
  })

  it('AC-034-57: Meta errors and missing configuration are classified', async () => {
    configure()
    const cases: Array<{ response: unknown; classification: string; code: string }> = [
      { response: jsonResponse({}, 500), classification: 'transient', code: 'HTTP_500' },
      { response: jsonResponse({}, 429), classification: 'transient', code: 'HTTP_429' },
      { response: new Error('timeout'), classification: 'transient', code: 'NETWORK' },
      { response: jsonResponse({}, 400), classification: 'permanent', code: 'HTTP_400' },
      { response: jsonResponse({}, 422), classification: 'permanent', code: 'HTTP_422' },
      { response: jsonResponse({}, 401), classification: 'transient', code: 'HTTP_401' },
      { response: jsonResponse({}, 403), classification: 'transient', code: 'HTTP_403' },
    ]
    for (const testCase of cases) {
      const { fetchImpl } = fakeCapi([testCase.response])
      const consumers = createMetaCapiConsumers({
        dedupStore: createMemoryDedupStore(),
        fetchImpl,
      })
      const outcome = await consumers['meta.complete']!(job('meta.complete', capiPayload()))
      expect(outcome).toEqual({
        ok: false,
        classification: testCase.classification,
        code: testCase.code,
      })
    }

    delete process.env.META_CAPI_TOKEN
    const missing = fakeCapi([])
    const unconfigured = createMetaCapiConsumers({
      dedupStore: createMemoryDedupStore(),
      fetchImpl: missing.fetchImpl,
    })
    const outcome = await unconfigured['meta.complete']!(job('meta.complete', capiPayload()))
    expect(outcome).toEqual({
      ok: false,
      classification: 'transient',
      code: 'META_NOT_CONFIGURED',
    })
    expect(missing.calls).toEqual([])

    configure()
    delete process.env.META_PIXEL_ID
    const missingPixel = fakeCapi([])
    const noPixel = createMetaCapiConsumers({
      dedupStore: createMemoryDedupStore(),
      fetchImpl: missingPixel.fetchImpl,
    })
    expect(await noPixel['meta.complete']!(job('meta.complete', capiPayload()))).toEqual({
      ok: false,
      classification: 'transient',
      code: 'META_NOT_CONFIGURED',
    })
  })

  it('AC-034-58: token and personal data never leak and dedup uses the meta key', async () => {
    configure()
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const memoryDedup = createMemoryDedupStore()
    const alreadyProcessed = vi.fn(memoryDedup.alreadyProcessed)
    const markProcessed = vi.fn(memoryDedup.markProcessed)
    const dedupStore = { alreadyProcessed, markProcessed }

    const leakyBody = {
      error: { message: `Invalid token ${TOKEN} for User@Example.com` },
    }
    const { fetchImpl } = fakeCapi([jsonResponse(leakyBody, 500), jsonResponse({})])
    const consumers = createMetaCapiConsumers({ dedupStore, fetchImpl })
    const metaJob = job('meta.complete', capiPayload())

    const failed = await consumers['meta.complete']!(metaJob)
    expect(failed).toEqual({ ok: false, classification: 'transient', code: 'HTTP_500' })
    expect(alreadyProcessed).toHaveBeenCalledWith('meta', `meta:CompleteRegistration:${EVENT_ID}`)
    expect(markProcessed).not.toHaveBeenCalled()

    expect(await consumers['meta.complete']!(metaJob)).toEqual({ ok: true })
    expect(markProcessed).toHaveBeenCalledWith('meta', `meta:CompleteRegistration:${EVENT_ID}`)

    const logged = JSON.stringify([...errorSpy.mock.calls, ...logSpy.mock.calls])
    expect(logged).not.toContain(TOKEN)
    expect(logged).not.toContain('User@Example.com')
    expect(logged).not.toContain('Invalid token')
  })
})
