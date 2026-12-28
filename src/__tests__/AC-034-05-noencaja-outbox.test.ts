import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import { handleQuizNoEncaja } from '../../api/quiz-noencaja'

import {
  createMockRes,
  EVENT_ID,
  postRequest,
  UUID_KEY,
  VALID_NOENCAJA_BODY,
} from './deliveryTestKit'

function setup() {
  const store = createMemoryDeliveryStore()
  const fetchSpy = vi.fn()
  vi.stubGlobal('fetch', fetchSpy)
  return { store, fetchSpy }
}

describe('AC-034 Task 5 — /api/quiz-noencaja through inbox and outbox', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-034-24: valid no-encaja returns 202 and enqueues only the operator email', async () => {
    const { store, fetchSpy } = setup()
    const { res, captured } = createMockRes()

    await handleQuizNoEncaja(postRequest(VALID_NOENCAJA_BODY), res, { store })

    expect(captured.status).toBe(202)
    expect(captured.body).toEqual({ event_id: EVENT_ID })
    const found = await store.getEventWithJobs(EVENT_ID)
    expect(found?.event.kind).toBe('noencaja')
    expect(found?.event.eventId).toBe(EVENT_ID)
    expect(found?.jobs.map((job) => job.eventType)).toEqual(['email.operator'])
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('AC-034-25: duplicate no-encaja retry creates no additional row or job', async () => {
    const { store } = setup()
    const first = createMockRes()
    await handleQuizNoEncaja(postRequest(VALID_NOENCAJA_BODY), first.res, { store })
    const retry = createMockRes()
    await handleQuizNoEncaja(postRequest(VALID_NOENCAJA_BODY), retry.res, { store })

    expect(retry.captured.status).toBe(202)
    expect(retry.captured.body).toEqual({ event_id: EVENT_ID })
    const found = await store.getEventWithJobs(EVENT_ID)
    expect(found?.jobs).toHaveLength(1)
    expect(found?.jobs[0].eventType).toBe('email.operator')
  })

  it('AC-034-26: invalid no-encaja requests persist nothing and never call providers', async () => {
    const { store, fetchSpy } = setup()
    const badKey = createMockRes()
    await handleQuizNoEncaja(postRequest(VALID_NOENCAJA_BODY, {}), badKey.res, { store })
    expect(badKey.captured.status).toBe(400)
    expect(badKey.captured.body).toMatchObject({ error: { code: 'INVALID_IDEMPOTENCY_KEY' } })

    const malformedKey = createMockRes()
    await handleQuizNoEncaja(
      postRequest(VALID_NOENCAJA_BODY, { 'Idempotency-Key': 'nope' }),
      malformedKey.res,
      { store }
    )
    expect(malformedKey.captured.body).toMatchObject({
      error: { code: 'INVALID_IDEMPOTENCY_KEY' },
    })

    const badPayload = createMockRes()
    await handleQuizNoEncaja(
      postRequest({ ...VALID_NOENCAJA_BODY, mensaje: '' }, { 'Idempotency-Key': UUID_KEY }),
      badPayload.res,
      { store }
    )
    expect(badPayload.captured.status).toBe(400)
    expect(badPayload.captured.body).toMatchObject({ error: { code: 'INVALID_PAYLOAD' } })

    expect(await store.getEventWithJobs(EVENT_ID)).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('AC-034-27: unconfigured store returns 503 and the handler has no Resend path', async () => {
    const { fetchSpy } = setup()
    const { res, captured } = createMockRes()
    await handleQuizNoEncaja(postRequest(VALID_NOENCAJA_BODY), res, { store: null })
    expect(captured.status).toBe(503)
    expect(captured.body).toMatchObject({
      error: { code: 'DELIVERY_STORE_NOT_CONFIGURED' },
    })
    expect(fetchSpy).not.toHaveBeenCalled()

    const source = readFileSync(resolve(process.cwd(), 'api/quiz-noencaja.ts'), 'utf8')
    expect(source).not.toContain('sendResendEmail')
    expect(source).not.toContain('resendEmail')
  })
})
