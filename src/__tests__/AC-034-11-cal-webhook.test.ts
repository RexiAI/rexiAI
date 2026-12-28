import { createHmac } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'

import { calEventId, normalizeCalEvent } from '../../api/_lib/delivery/calEvent'
import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import type { ApiRequest } from '../../api/_lib/httpTypes'
import { handleCalWebhook } from '../../api/cal-webhook'

import { createMockRes, NOW } from './deliveryTestKit'

const SECRET = 'cal_webhook_secret'

const CAL_BODY = {
  triggerEvent: 'BOOKING_CREATED',
  createdAt: '2029-12-01T10:00:00.000Z',
  payload: {
    uid: 'book-uid-1',
    startTime: '2030-01-15T10:00:00.000Z',
    attendees: [{ email: 'ana@acme.es', name: 'Ana' }],
  },
}

function sign(rawBody: string, secret = SECRET): string {
  return createHmac('sha256', secret).update(rawBody).digest('hex')
}

function calRequest(
  body: unknown,
  raw: string = JSON.stringify(body),
  signature?: string
): ApiRequest {
  const headers: Record<string, string> = {}
  if (signature !== undefined) headers['X-Cal-Signature-256'] = signature
  return { method: 'POST', headers, body, bodyRaw: raw }
}

function signedRequest(body: unknown = CAL_BODY): ApiRequest {
  const raw = JSON.stringify(body)
  return calRequest(body, raw, sign(raw))
}

function expectedEventId(): string {
  const normalized = normalizeCalEvent(CAL_BODY)
  if (!normalized) throw new Error('invalid fixture')
  return calEventId(normalized)
}

describe('AC-034 Task 11 — Cal.com webhook receiver', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('AC-034-59: valid signed event persists inbox, transition and jobs before 200', async () => {
    process.env.CAL_WEBHOOK_SECRET = SECRET
    const store = createMemoryDeliveryStore()
    const { res, captured } = createMockRes()

    await handleCalWebhook(signedRequest(), res, { store, now: NOW })

    expect(captured.status).toBe(200)
    expect(captured.body).toEqual({ ok: true, duplicate: false })
    const eventId = expectedEventId()
    expect(eventId).toMatch(/^rexiai:calcom:[0-9a-f]{32}$/)
    const found = await store.getEventWithJobs(eventId)
    expect(found?.event).toMatchObject({
      eventId,
      kind: 'calcom',
      brand: 'rexiai',
      triggerEvent: 'BOOKING_CREATED',
      bookingUid: 'book-uid-1',
      startTime: '2030-01-15T10:00:00.000Z',
      sourceCreatedAt: '2029-12-01T10:00:00.000Z',
      payload: CAL_BODY,
    })
    const topics = (found?.jobs ?? []).map((job) => job.eventType).sort()
    expect(topics).toEqual(['crm.booking', 'meta.schedule'])
    const transitions = await store.listBookingTransitions('book-uid-1')
    expect(transitions).toHaveLength(1)
    expect(transitions[0].resolution).toBe('applied')
  })

  it('AC-034-60: unconfigured webhook secret fails closed and persists nothing', async () => {
    delete process.env.CAL_WEBHOOK_SECRET
    const store = createMemoryDeliveryStore()
    const first = createMockRes()
    await handleCalWebhook(signedRequest(), first.res, { store, now: NOW })
    expect(first.captured.status).toBe(503)
    expect(first.captured.body).toMatchObject({
      error: { code: 'CAL_WEBHOOK_NOT_CONFIGURED' },
    })

    process.env.CAL_WEBHOOK_SECRET = '   '
    const blank = createMockRes()
    await handleCalWebhook(signedRequest(), blank.res, { store, now: NOW })
    expect(blank.captured.status).toBe(503)

    expect(await store.getEventWithJobs(expectedEventId())).toBeNull()
    expect(await store.listBookingTransitions('book-uid-1')).toEqual([])
  })

  it('AC-034-61: missing or invalid HMAC signature is rejected before persistence', async () => {
    process.env.CAL_WEBHOOK_SECRET = SECRET
    const store = createMemoryDeliveryStore()
    const raw = JSON.stringify(CAL_BODY)
    const tampered = JSON.stringify({ ...CAL_BODY, createdAt: '2029-12-01T10:00:01.000Z' })

    for (const request of [
      calRequest(CAL_BODY, raw),
      calRequest(CAL_BODY, raw, sign(raw, 'other-secret')),
      calRequest(JSON.parse(tampered), tampered, sign(raw)),
    ]) {
      const out = createMockRes()
      await handleCalWebhook(request, out.res, { store, now: NOW })
      expect(out.captured.status).toBe(401)
      expect(out.captured.body).toMatchObject({ error: { code: 'INVALID_SIGNATURE' } })
    }
    expect(await store.getEventWithJobs(expectedEventId())).toBeNull()

    const source = readFileSync(resolve(process.cwd(), 'api/cal-webhook.ts'), 'utf8')
    expect(source).toContain('createHmac')
    expect(source).toContain('safeEqualStrings(')
  })

  it('AC-034-62: invalid payload or method is rejected without persistence', async () => {
    process.env.CAL_WEBHOOK_SECRET = SECRET
    const store = createMemoryDeliveryStore()
    const badBodies = [
      { ...CAL_BODY, triggerEvent: 'BOOKING_UNKNOWN' },
      { ...CAL_BODY, payload: { ...CAL_BODY.payload, uid: '' } },
      { ...CAL_BODY, payload: { ...CAL_BODY.payload, startTime: 'nope' } },
      { ...CAL_BODY, createdAt: 'not-a-date' },
    ]
    for (const body of badBodies) {
      const out = createMockRes()
      await handleCalWebhook(signedRequest(body), out.res, { store, now: NOW })
      expect(out.captured.status).toBe(400)
      expect(out.captured.body).toMatchObject({ error: { code: 'INVALID_EVENT' } })
    }

    const badJsonRaw = '{not-json'
    const badJson = createMockRes()
    await handleCalWebhook(calRequest(undefined, badJsonRaw, sign(badJsonRaw)), badJson.res, {
      store,
      now: NOW,
    })
    expect(badJson.captured.status).toBe(400)
    expect(badJson.captured.body).toMatchObject({ error: { code: 'INVALID_EVENT' } })

    const wrongMethod = createMockRes()
    await handleCalWebhook(
      { method: 'GET', headers: { 'X-Cal-Signature-256': sign('') }, bodyRaw: '' },
      wrongMethod.res,
      { store, now: NOW }
    )
    expect(wrongMethod.captured.status).toBe(405)
    expect(wrongMethod.captured.body).toMatchObject({ error: { code: 'METHOD_NOT_ALLOWED' } })
    expect(await store.getEventWithJobs(expectedEventId())).toBeNull()
    expect(await store.listBookingTransitions('book-uid-1')).toEqual([])
  })

  it('AC-034-63: event id is stable and duplicate deliveries are no-ops', async () => {
    process.env.CAL_WEBHOOK_SECRET = SECRET
    const store = createMemoryDeliveryStore()
    const first = createMockRes()
    await handleCalWebhook(signedRequest(), first.res, { store, now: NOW })
    const second = createMockRes()
    await handleCalWebhook(signedRequest(), second.res, { store, now: NOW })

    expect(first.captured.body).toEqual({ ok: true, duplicate: false })
    expect(second.captured.status).toBe(200)
    expect(second.captured.body).toEqual({ ok: true, duplicate: true })
    const eventId = expectedEventId()
    const found = await store.getEventWithJobs(eventId)
    expect(found?.jobs).toHaveLength(2)
    expect(await store.listBookingTransitions('book-uid-1')).toHaveLength(1)

    const base = normalizeCalEvent(CAL_BODY)!
    const baseId = calEventId(base)
    expect(calEventId({ ...base, triggerEvent: 'BOOKING_RESCHEDULED' })).not.toBe(baseId)
    expect(calEventId({ ...base, uid: 'other-uid' })).not.toBe(baseId)
    expect(calEventId({ ...base, createdAt: '2029-12-01T10:00:01.000Z' })).not.toBe(baseId)
    expect(calEventId({ ...base, startTime: '2030-01-16T10:00:00.000Z' })).not.toBe(baseId)
  })
})
