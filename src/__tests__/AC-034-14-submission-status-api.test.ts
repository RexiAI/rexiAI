import { describe, expect, it } from 'vitest'

import { ingestNoEncajaSubmission } from '../../api/_lib/delivery/ingestNoEncaja'
import { ingestQuizSubmission } from '../../api/_lib/delivery/ingestQuiz'
import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import type { DeliveryStore } from '../../api/_lib/delivery/store'
import type { ApiRequest } from '../../api/_lib/httpTypes'
import { handleSubmissions } from '../../api/submissions'

import {
  bookingEvent,
  createMockRes,
  EVENT_ID,
  NOW,
  noEncajaLead,
  quizLead,
  UUID_KEY,
} from './deliveryTestKit'

const SECOND_UUID = '123e4567-e89b-42d3-a456-426614174001'
const SECOND_EVENT = `rexiai:quiz:${SECOND_UUID}`
const THIRD_UUID = '123e4567-e89b-42d3-a456-426614174002'
const THIRD_EVENT = `rexiai:quiz:${THIRD_UUID}`

const CHANNEL_KEYS = [
  'email_visitor',
  'email_operator',
  'crm_contact',
  'crm_opportunity',
  'meta_complete',
  'meta_lead',
  'meta_schedule',
  'crm_booking',
]

function statusRequest(id: string, method = 'GET'): ApiRequest {
  return { method, query: { id } }
}

async function getStatus(store: DeliveryStore | null, id: string, method = 'GET') {
  const out = createMockRes()
  await handleSubmissions(statusRequest(id, method), out.res, { store })
  return out
}

async function claimAll(store: DeliveryStore, now: Date) {
  return store.claimBatch({
    now,
    workerId: 'w1',
    limit: 50,
    leaseSeconds: 60,
    maxAttempts: 5,
  })
}

async function sentExceptMeta(store: DeliveryStore) {
  const claimed = await claimAll(store, NOW)
  const byTopic = new Map(claimed.jobs.map((job) => [job.eventType, job]))
  for (const topic of [
    'email.visitor',
    'email.operator',
    'crm.contact',
    'crm.opportunity',
  ] as const) {
    await store.markSent(byTopic.get(topic)!.id, NOW)
  }
  for (const topic of ['meta.complete', 'meta.lead'] as const) {
    await store.markFailed({
      jobId: byTopic.get(topic)!.id,
      now: NOW,
      errorCode: 'HTTP_500',
      availableAt: NOW,
    })
  }
}

describe('AC-034 Task 14 — submission status API', () => {
  it('AC-034-77: status returns per-channel state and job traceability for one event', async () => {
    const store = createMemoryDeliveryStore()
    await ingestQuizSubmission({ store, idempotencyKey: UUID_KEY, lead: quizLead() })
    await sentExceptMeta(store)

    const out = await getStatus(store, EVENT_ID)

    expect(out.captured.status).toBe(200)
    const body = out.captured.body as {
      event_id: string
      channels: Record<string, string>
      jobs: Array<Record<string, unknown>>
    }
    expect(body.event_id).toBe(EVENT_ID)
    expect(Object.keys(body.channels).sort()).toEqual([...CHANNEL_KEYS].sort())
    expect(body.channels).toMatchObject({
      email_visitor: 'delivered',
      email_operator: 'delivered',
      crm_contact: 'delivered',
      crm_opportunity: 'delivered',
      meta_complete: 'accepted',
      meta_lead: 'accepted',
      meta_schedule: 'not_applicable',
      crm_booking: 'not_applicable',
    })
    expect(body.jobs).toHaveLength(6)
    for (const job of body.jobs) {
      expect(Object.keys(job).sort()).toEqual(['attempts', 'last_error_code', 'status', 'topic'])
    }
    const metaJob = body.jobs.find((job) => job.topic === 'meta.complete')
    expect(metaJob).toEqual({
      topic: 'meta.complete',
      status: 'pending',
      attempts: 1,
      last_error_code: 'HTTP_500',
    })
  })

  it('AC-034-78: milestones follow the delivery groups and absent topics are not applicable', async () => {
    const store = createMemoryDeliveryStore()
    await ingestQuizSubmission({ store, idempotencyKey: UUID_KEY, lead: quizLead() })
    await sentExceptMeta(store)

    const before = await getStatus(store, EVENT_ID)
    const beforeBody = before.captured.body as { milestones: string[] }
    expect(beforeBody.milestones).toEqual(['accepted', 'email_delivered', 'crm_synced'])
    expect(beforeBody.milestones).not.toContain('meta_sent')

    const metaClaim = await claimAll(store, NOW)
    for (const job of metaClaim.jobs) {
      await store.markSent(job.id, NOW)
    }
    const after = await getStatus(store, EVENT_ID)
    const afterBody = after.captured.body as { milestones: string[] }
    expect(afterBody.milestones).toEqual(['accepted', 'email_delivered', 'crm_synced', 'meta_sent'])

    await ingestNoEncajaSubmission({
      store,
      idempotencyKey: SECOND_UUID,
      lead: noEncajaLead(),
    })
    const noEncajaClaim = await claimAll(store, NOW)
    for (const job of noEncajaClaim.jobs) {
      await store.markSent(job.id, NOW)
    }
    const noEncaja = await getStatus(store, SECOND_EVENT)
    const noEncajaBody = noEncaja.captured.body as {
      milestones: string[]
      channels: Record<string, string>
    }
    expect(noEncajaBody.milestones).toEqual(['accepted', 'email_delivered'])
    expect(noEncajaBody.channels.email_operator).toBe('delivered')
    for (const key of [
      'email_visitor',
      'crm_contact',
      'crm_opportunity',
      'meta_complete',
      'meta_lead',
      'meta_schedule',
      'crm_booking',
    ]) {
      expect(noEncajaBody.channels[key]).toBe('not_applicable')
    }

    const calEvent = bookingEvent({
      triggerEvent: 'BOOKING_CREATED',
      uid: 'B-status',
      eventId: 'rexiai:calcom:status-event',
    })
    await store.applyBookingEvent(calEvent)
    const calStatus = await getStatus(store, calEvent.eventId)
    const calChannels = (calStatus.captured.body as { channels: Record<string, string> }).channels
    for (const key of [
      'email_visitor',
      'email_operator',
      'crm_contact',
      'crm_opportunity',
      'meta_complete',
      'meta_lead',
    ]) {
      expect(calChannels[key]).toBe('not_applicable')
    }
    expect(calChannels.meta_schedule).toBe('accepted')
    expect(calChannels.crm_booking).toBe('accepted')
  })

  it('AC-034-79: invalid, unknown and wrong-method status requests are rejected', async () => {
    const store = createMemoryDeliveryStore()
    const missing = createMockRes()
    await handleSubmissions({ method: 'GET', query: {} }, missing.res, { store })
    expect(missing.captured.status).toBe(400)
    expect(missing.captured.body).toMatchObject({ error: { code: 'INVALID_EVENT_ID' } })

    const blank = await getStatus(store, '   ')
    expect(blank.captured.status).toBe(400)
    expect(blank.captured.body).toMatchObject({ error: { code: 'INVALID_EVENT_ID' } })

    const unknown = await getStatus(store, SECOND_EVENT)
    expect(unknown.captured.status).toBe(404)
    expect(unknown.captured.body).toMatchObject({ error: { code: 'SUBMISSION_NOT_FOUND' } })

    const wrongMethod = await getStatus(store, EVENT_ID, 'POST')
    expect(wrongMethod.captured.status).toBe(405)
    expect(wrongMethod.captured.body).toMatchObject({ error: { code: 'METHOD_NOT_ALLOWED' } })

    const unconfigured = await getStatus(null, EVENT_ID)
    expect(unconfigured.captured.status).toBe(503)
    expect(unconfigured.captured.body).toMatchObject({
      error: { code: 'DELIVERY_STORE_NOT_CONFIGURED' },
    })
  })

  it('AC-034-80: status response excludes personal data, tokens and provider bodies', async () => {
    const store = createMemoryDeliveryStore()
    await ingestNoEncajaSubmission({
      store,
      idempotencyKey: THIRD_UUID,
      lead: noEncajaLead({ mensaje: 'confidential-message' }),
    })
    const claimed = await claimAll(store, NOW)
    const jobId = claimed.jobs[0].id
    await store.markFailed({
      jobId,
      now: NOW,
      errorCode: 'HTTP_500: {"email":"lucia@micro.es"} token=re_live_secret',
      availableAt: NOW,
    })

    const out = await getStatus(store, THIRD_EVENT)
    expect(out.captured.status).toBe(200)
    expect(out.captured.headers['cache-control']).toBe('no-store')
    const serialized = JSON.stringify(out.captured.body)
    for (const forbidden of [
      'lucia@micro.es',
      'Lucía',
      'confidential-message',
      're_live_secret',
      'RESEND_API_KEY',
      'provider body',
    ]) {
      expect(serialized).not.toContain(forbidden)
    }
    const job = (out.captured.body as { jobs: Array<Record<string, unknown>> }).jobs[0]
    expect(job.last_error_code).toBe('ERROR')

    await store.markFailed({
      jobId,
      now: NOW,
      errorCode: 'HTTP_400',
      availableAt: NOW,
    })
    const allowlisted = await getStatus(store, THIRD_EVENT)
    const secondJob = (allowlisted.captured.body as { jobs: Array<Record<string, unknown>> })
      .jobs[0]
    expect(secondJob.last_error_code).toBe('HTTP_400')
  })

  it('AC-034-81: a dead-letter channel is visible while siblings stay delivered', async () => {
    const store = createMemoryDeliveryStore()
    await ingestQuizSubmission({ store, idempotencyKey: UUID_KEY, lead: quizLead() })
    const claimed = await claimAll(store, NOW)
    const byTopic = new Map(claimed.jobs.map((job) => [job.eventType, job]))
    await store.markSent(byTopic.get('email.visitor')!.id, NOW)
    await store.markDeadLetter(byTopic.get('meta.complete')!.id, NOW, 'HTTP_400')

    const out = await getStatus(store, EVENT_ID)
    const body = out.captured.body as {
      event_id: string
      channels: Record<string, string>
      jobs: Array<Record<string, unknown>>
    }
    expect(body.event_id).toBe(EVENT_ID)
    expect(body.channels.meta_complete).toBe('dead_letter')
    expect(body.channels.email_visitor).toBe('delivered')
    const deadJob = body.jobs.find((job) => job.topic === 'meta.complete')
    expect(deadJob).toMatchObject({ status: 'dead_letter', last_error_code: 'HTTP_400' })

    const second = await getStatus(store, EVENT_ID)
    const secondChannels = (second.captured.body as { channels: Record<string, string> }).channels
    expect(secondChannels.email_visitor).toBe('delivered')
    expect(secondChannels.meta_complete).toBe('dead_letter')
  })
})
