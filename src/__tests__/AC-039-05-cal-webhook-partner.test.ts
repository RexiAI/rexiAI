import { createHmac } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'

import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import type { ApiRequest } from '../../api/_lib/httpTypes'
import { handleCalWebhook } from '../../api/cal-webhook'

import { createMockRes, NOW } from './deliveryTestKit'

const PARTNER_BOOKING = {
  triggerEvent: 'BOOKING_CREATED',
  createdAt: '2029-12-02T14:00:00.000Z',
  payload: {
    uid: 'partner-mx-uid-42',
    startTime: '2030-02-10T16:00:00.000Z',
    organizer: { email: 'partner-mx@partner.example', name: 'Partner MX' },
    attendees: [{ email: 'cliente@acme.mx', name: 'Cliente MX' }],
  },
}

function sign(rawBody: string, secret: string): string {
  return createHmac('sha256', secret).update(rawBody).digest('hex')
}

function signedRequest(body: unknown, secret?: string): ApiRequest {
  const raw = JSON.stringify(body)
  const headers: Record<string, string> = {}
  if (secret !== undefined) {
    headers['x-cal-signature-256'] = secret ? sign(raw, secret) : ''
  }
  return { method: 'POST', headers, body, bodyRaw: raw }
}

describe('AC-039-05: Configurable multi-secret Cal.com webhook support for CAPI tracking', () => {
  const originalEnv = { ...process.env }

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('AC-039-20 — Webhook accepts valid booking signed with primary CAL_WEBHOOK_SECRET', async () => {
    process.env['CAL_WEBHOOK_SECRET'] = 'primary-secret'
    process.env['CAL_WEBHOOK_SECRETS'] = 'partner-a-secret, partner-b-secret'
    const store = createMemoryDeliveryStore()
    const applySpy = vi.spyOn(store, 'applyBookingEvent')
    const { res, captured } = createMockRes()

    await handleCalWebhook(signedRequest(PARTNER_BOOKING, 'primary-secret'), res, {
      store,
      now: NOW,
    })

    expect(captured.status).toBe(200)
    expect(captured.body).toEqual({ ok: true, duplicate: false })
    expect(applySpy).toHaveBeenCalledTimes(1)
    expect(applySpy.mock.calls[0]?.[0]).toMatchObject({
      brand: 'rexiai',
      kind: 'calcom',
      attendeeEmail: 'cliente@acme.mx',
    })
  })

  it('AC-039-21 — Webhook accepts valid booking signed with any secret in CAL_WEBHOOK_SECRETS', async () => {
    process.env['CAL_WEBHOOK_SECRET'] = 'primary-secret'
    process.env['CAL_WEBHOOK_SECRETS'] = 'partner-a-secret, , partner-b-secret '
    const store = createMemoryDeliveryStore()
    const applySpy = vi.spyOn(store, 'applyBookingEvent')
    const { res, captured } = createMockRes()

    await handleCalWebhook(signedRequest(PARTNER_BOOKING, 'partner-b-secret'), res, {
      store,
      now: NOW,
    })

    expect(captured.status).toBe(200)
    expect(captured.body).toEqual({ ok: true, duplicate: false })
    expect(applySpy).toHaveBeenCalledTimes(1)
    expect(applySpy.mock.calls[0]?.[0]).toMatchObject({
      brand: 'rexiai',
      kind: 'calcom',
      bookingUid: 'partner-mx-uid-42',
      startTime: '2030-02-10T16:00:00.000Z',
    })
  })

  it('AC-039-22 — Webhook rejects invalid signature when no configured secret matches', async () => {
    process.env['CAL_WEBHOOK_SECRET'] = 'primary-secret'
    process.env['CAL_WEBHOOK_SECRETS'] = 'partner-a-secret,partner-b-secret'
    const store = createMemoryDeliveryStore()
    const applySpy = vi.spyOn(store, 'applyBookingEvent')

    const wrong = createMockRes()
    await handleCalWebhook(signedRequest(PARTNER_BOOKING, 'wrong-secret'), wrong.res, {
      store,
      now: NOW,
    })
    expect(wrong.captured.status).toBe(401)
    expect(wrong.captured.body).toMatchObject({ error: { code: 'INVALID_SIGNATURE' } })

    const empty = createMockRes()
    await handleCalWebhook(signedRequest(PARTNER_BOOKING, ''), empty.res, { store, now: NOW })
    expect(empty.captured.status).toBe(401)
    expect(empty.captured.body).toMatchObject({ error: { code: 'INVALID_SIGNATURE' } })
    expect(applySpy).not.toHaveBeenCalled()
  })

  it('AC-039-23 — Webhook returns 503 only when no webhook secret is configured', async () => {
    delete process.env['CAL_WEBHOOK_SECRET']
    delete process.env['CAL_WEBHOOK_SECRETS']
    const store = createMemoryDeliveryStore()

    const none = createMockRes()
    await handleCalWebhook(signedRequest(PARTNER_BOOKING, 'any'), none.res, { store, now: NOW })
    expect(none.captured.status).toBe(503)
    expect(none.captured.body).toMatchObject({ error: { code: 'CAL_WEBHOOK_NOT_CONFIGURED' } })

    process.env['CAL_WEBHOOK_SECRETS'] = ' ,  , '
    const blankList = createMockRes()
    await handleCalWebhook(signedRequest(PARTNER_BOOKING, 'any'), blankList.res, {
      store,
      now: NOW,
    })
    expect(blankList.captured.status).toBe(503)

    // Works when ONLY CAL_WEBHOOK_SECRETS is configured (primary unset)
    process.env['CAL_WEBHOOK_SECRETS'] = 'only-partner-secret'
    const onlyPartner = createMockRes()
    await handleCalWebhook(signedRequest(PARTNER_BOOKING, 'only-partner-secret'), onlyPartner.res, {
      store,
      now: NOW,
    })
    expect(onlyPartner.captured.status).toBe(200)
  })

  it('documents CAL_WEBHOOK_SECRETS in .env.example as server-only', () => {
    const envExample = readFileSync(resolve(process.cwd(), '.env.example'), 'utf8')
    expect(envExample).toMatch(/^CAL_WEBHOOK_SECRETS=/m)
    expect(envExample).not.toMatch(/^VITE_CAL_WEBHOOK_SECRETS=/m)
  })
})
