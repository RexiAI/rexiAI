import { afterEach, describe, expect, it, vi } from 'vitest'

import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import { handleQuizSubmit } from '../../api/quiz-submit'

import { createMockRes, EVENT_ID, postRequest, UUID_KEY, VALID_QUIZ_BODY } from './deliveryTestKit'

function setup() {
  const store = createMemoryDeliveryStore()
  const fetchSpy = vi.fn()
  vi.stubGlobal('fetch', fetchSpy)
  return { store, fetchSpy }
}

describe('AC-034 Task 3 — /api/quiz-submit asynchronous contract', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-034-13: valid submission returns 202 event_id and calls no provider', async () => {
    const { store, fetchSpy } = setup()
    const { res, captured } = createMockRes()

    await handleQuizSubmit(postRequest(VALID_QUIZ_BODY), res, { store })

    expect(captured.status).toBe(202)
    expect(captured.body).toEqual({ event_id: EVENT_ID })
    const found = await store.getEventWithJobs(EVENT_ID)
    expect(found?.event.kind).toBe('quiz')
    expect(found?.jobs.length).toBe(6)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('AC-034-14: missing or malformed Idempotency-Key is rejected before ingestion', async () => {
    const { store, fetchSpy } = setup()
    const missing = createMockRes()
    await handleQuizSubmit(postRequest(VALID_QUIZ_BODY, {}), missing.res, { store })
    expect(missing.captured.status).toBe(400)
    expect(missing.captured.body).toMatchObject({
      error: { code: 'INVALID_IDEMPOTENCY_KEY' },
    })

    const malformed = createMockRes()
    await handleQuizSubmit(
      postRequest(VALID_QUIZ_BODY, { 'Idempotency-Key': 'not-a-uuid' }),
      malformed.res,
      { store }
    )
    expect(malformed.captured.status).toBe(400)
    expect(await store.getEventWithJobs(EVENT_ID)).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('AC-034-15: invalid quiz payload is rejected before ingestion', async () => {
    const { store, fetchSpy } = setup()
    const cases = [
      { ...VALID_QUIZ_BODY, nombre: '' },
      { ...VALID_QUIZ_BODY, email: 'bad' },
      { ...VALID_QUIZ_BODY, score: 101 },
    ]
    for (const body of cases) {
      const { res, captured } = createMockRes()
      await handleQuizSubmit(postRequest(body), res, { store })
      expect(captured.status).toBe(400)
      expect(captured.body).toMatchObject({ error: { code: 'INVALID_PAYLOAD' } })
    }
    expect(await store.getEventWithJobs(EVENT_ID)).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('AC-034-16: duplicate retry returns the same 202 event id without duplicating work', async () => {
    const { store } = setup()
    const first = createMockRes()
    await handleQuizSubmit(postRequest(VALID_QUIZ_BODY), first.res, { store })
    const second = createMockRes()
    await handleQuizSubmit(postRequest(VALID_QUIZ_BODY), second.res, { store })

    expect(first.captured.body).toEqual({ event_id: EVENT_ID })
    expect(second.captured.status).toBe(202)
    expect(second.captured.body).toEqual({ event_id: EVENT_ID })
    const found = await store.getEventWithJobs(EVENT_ID)
    expect(found?.jobs).toHaveLength(6)
  })

  it('AC-034-17: non-POST requests return 405 and persist nothing', async () => {
    const { store, fetchSpy } = setup()
    const { res, captured } = createMockRes()
    await handleQuizSubmit({ method: 'GET', headers: { 'Idempotency-Key': UUID_KEY } }, res, {
      store,
    })
    expect(captured.status).toBe(405)
    expect(captured.body).toMatchObject({ error: { code: 'METHOD_NOT_ALLOWED' } })
    expect(await store.getEventWithJobs(EVENT_ID)).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('AC-034-18: unconfigured delivery store returns 503 without leaking details', async () => {
    const { fetchSpy } = setup()
    const { res, captured } = createMockRes()
    await handleQuizSubmit(postRequest(VALID_QUIZ_BODY), res, { store: null })
    expect(captured.status).toBe(503)
    expect(captured.body).toEqual({
      error: {
        code: 'DELIVERY_STORE_NOT_CONFIGURED',
        message: expect.any(String),
      },
    })
    expect(JSON.stringify(captured.body)).not.toContain('ana@acme.es')
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('store failures return a fixed 503 envelope without SQL or payload leakage', async () => {
    const store = createMemoryDeliveryStore({
      onAfterInboxInsert: () => {
        throw new Error('SQL insert into inbox_events failed for ana@acme.es')
      },
    })
    const { res, captured } = createMockRes()
    await handleQuizSubmit(postRequest(VALID_QUIZ_BODY), res, { store })
    expect(captured.status).toBe(503)
    expect(captured.body).toEqual({
      error: { code: 'DELIVERY_STORE_ERROR', message: 'Delivery store unavailable' },
    })
    expect(JSON.stringify(captured.body)).not.toContain('ana@acme.es')
    expect(JSON.stringify(captured.body)).not.toContain('inbox_events')
  })
})
