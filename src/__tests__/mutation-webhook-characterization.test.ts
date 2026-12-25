// Characterization of the Stripe webhook: signature gate, event dedup, metadata
// extraction, the standard / existing / recorded-billing flows and the bodies
// each answers with. Boundaries mocked: Stripe client, dedup store, calendar,
// email, free-hour store, calendar provider.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const m = vi.hoisted(() => ({
  construct: vi.fn(),
  wasProcessed: vi.fn(),
  markProcessed: vi.fn(),
  createEvent: vi.fn(),
  findEvent: vi.fn(),
  overlap: vi.fn(),
  sendOperator: vi.fn(),
  sendClient: vi.fn(),
  markFree: vi.fn(),
}))

vi.mock('../domain/stripeClient', () => ({
  getStripe: () => ({ webhooks: { constructEvent: m.construct } }),
}))
vi.mock('../domain/webhookDedup', () => ({
  wasProcessed: m.wasProcessed,
  markProcessed: m.markProcessed,
}))
vi.mock('../domain/calendar', () => ({
  createCalendarEvent: m.createEvent,
  findEventByBookingId: m.findEvent,
  findOverlappingBookingId: m.overlap,
}))
vi.mock('../domain/providers', () => ({ getCalendarProvider: () => 'PROVIDER' }))
vi.mock('../domain/email', () => ({
  sendOperatorEmail: m.sendOperator,
  sendClientEmail: m.sendClient,
}))
vi.mock('../domain/freeHour', () => ({ markFreeHourUsed: m.markFree }))

import webhook, { _resetEmailSent } from '../../api/stripe-webhook'

function makeRes() {
  return { status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() } as any
}

function req(over: Record<string, unknown> = {}) {
  return {
    method: 'POST',
    headers: { 'stripe-signature': 'sig' },
    bodyRaw: '{"a":1}',
    ...over,
  } as any
}

function event(
  session: Record<string, unknown>,
  id = 'evt_1',
  type = 'checkout.session.completed'
) {
  return { id, type, data: { object: session } }
}

const STANDARD_META = {
  email: 'ana@example.com',
  name: 'Ana',
  date: '2099-03-01',
  start_time: '10:00',
  hours: '2',
  join_url: 'https://teams.example/j',
  locale: 'en',
}

async function run(ev: unknown, r = req()) {
  m.construct.mockReturnValue(ev)
  const res = makeRes()
  await webhook(r, res)
  return res
}

let errors: ReturnType<typeof vi.spyOn>
const saved = { secret: process.env['STRIPE_WEBHOOK_SECRET'] }

beforeEach(() => {
  vi.resetAllMocks()
  _resetEmailSent()
  process.env['STRIPE_WEBHOOK_SECRET'] = 'whsec'
  delete process.env['AVAILABILITY_TIMEZONE']
  delete process.env['TIMEZONE']
  m.wasProcessed.mockResolvedValue(false)
  m.markProcessed.mockResolvedValue(undefined)
  m.createEvent.mockResolvedValue(undefined)
  m.findEvent.mockResolvedValue(false)
  m.overlap.mockResolvedValue(null)
  m.sendOperator.mockResolvedValue(undefined)
  m.sendClient.mockResolvedValue(undefined)
  m.markFree.mockResolvedValue({ burned: true })
  errors = vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  errors.mockRestore()
  if (saved.secret === undefined) delete process.env['STRIPE_WEBHOOK_SECRET']
  else process.env['STRIPE_WEBHOOK_SECRET'] = saved.secret
})

describe('webhook signature gate', () => {
  it('answers 405 for a non-POST and never verifies', async () => {
    const res = await run(null, req({ method: 'GET' }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(405)
    expect(m.construct).not.toHaveBeenCalled()
  })

  it.each([undefined, '', '   '])('answers 503 when the secret is %j', async (secret) => {
    if (secret === undefined) delete process.env['STRIPE_WEBHOOK_SECRET']
    else process.env['STRIPE_WEBHOOK_SECRET'] = secret
    const res = await run(null)
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(503)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'NOT_CONFIGURED', message: 'Webhook is not configured' },
    })
    expect(m.construct).not.toHaveBeenCalled()
  })

  it('answers 400 when the signature header is missing', async () => {
    const res = await run(null, req({ headers: {} }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'INVALID_SIGNATURE', message: 'Invalid signature' },
    })
    expect(m.construct).not.toHaveBeenCalled()
  })

  it('answers 400 when there are no headers at all', async () => {
    const res = await run(null, req({ headers: undefined }))
    expect(res.status).toHaveBeenCalledWith(400)
    expect(m.construct).not.toHaveBeenCalled()
  })

  it('answers 400 and logs when verification throws', async () => {
    m.construct.mockImplementation(() => {
      throw new Error('bad sig')
    })
    const res = makeRes()
    await webhook(req(), res)
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'INVALID_SIGNATURE', message: 'Invalid signature' },
    })
    expect(errors).toHaveBeenCalledWith('[stripe-webhook] signature verification failed: bad sig')
  })

  it('verifies the raw body string with the signature and secret', async () => {
    await run(event({}, 'e', 'invoice.paid'))
    expect(m.construct).toHaveBeenCalledWith('{"a":1}', 'sig', 'whsec')
  })

  it('prefers bodyRaw over body', async () => {
    await run(event({}, 'e', 'x'), req({ bodyRaw: 'RAW', body: 'PARSED' }))
    expect(m.construct).toHaveBeenCalledWith('RAW', 'sig', 'whsec')
  })

  it('uses a string body as-is when there is no bodyRaw', async () => {
    await run(event({}, 'e', 'x'), req({ bodyRaw: undefined, body: 'PARSED' }))
    expect(m.construct).toHaveBeenCalledWith('PARSED', 'sig', 'whsec')
  })

  it('serialises an object body when there is no bodyRaw', async () => {
    await run(event({}, 'e', 'x'), req({ bodyRaw: undefined, body: { k: 1 } }))
    expect(m.construct).toHaveBeenCalledWith('{"k":1}', 'sig', 'whsec')
  })

  it('verifies an empty payload when there is neither bodyRaw nor body', async () => {
    await run(event({}, 'e', 'x'), req({ bodyRaw: undefined, body: undefined }))
    expect(m.construct).toHaveBeenCalledWith('', 'sig', 'whsec')
  })
})

describe('webhook event routing and dedup', () => {
  it('acknowledges an irrelevant event without touching anything', async () => {
    const res = await run(event({ id: 'cs', metadata: STANDARD_META }, 'e', 'invoice.paid'))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({ received: true })
    expect(m.wasProcessed).not.toHaveBeenCalled()
    expect(m.findEvent).not.toHaveBeenCalled()
  })

  it('rejects a session with incomplete metadata with 400 and stops', async () => {
    const res = await run(event({ id: 'cs', metadata: { email: 'a@b.co' } }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'INVALID_METADATA', message: 'Missing booking metadata' },
    })
    expect(m.wasProcessed).not.toHaveBeenCalled()
  })

  it('treats a null metadata object as incomplete, not a crash', async () => {
    const res = await run(event({ id: 'cs', metadata: null, customer_email: 'a@b.co' }))
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'INVALID_METADATA', message: 'Missing booking metadata' },
    })
  })

  it.each([
    ['email', { date: '2099-03-01', start_time: '10:00' }],
    ['date', { email: 'a@b.co', start_time: '10:00' }],
    ['start_time', { email: 'a@b.co', date: '2099-03-01' }],
  ])('rejects a standard session lacking %s', async (_k, metadata) => {
    const res = await run(event({ id: 'cs', metadata }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(m.findEvent).not.toHaveBeenCalled()
  })

  it('falls back to the session customer_email', async () => {
    const res = await run(
      event({
        id: 'cs',
        customer_email: 'cust@x.co',
        metadata: { date: '2099-03-01', start_time: '10:00' },
      })
    )
    expect(res.status).toHaveBeenCalledWith(200)
    expect(m.markFree).toHaveBeenCalledWith('cust@x.co')
  })

  it('answers 500 STRIPE_ERROR and logs when the dedup lookup fails, without dispatching', async () => {
    m.wasProcessed.mockRejectedValue(new Error('redis down'))
    const res = await run(event({ id: 'cs', metadata: STANDARD_META }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'STRIPE_ERROR', message: 'Payment provider error' },
    })
    expect(errors).toHaveBeenCalledWith('[stripe-webhook] dedup lookup failed: redis down')
    expect(m.findEvent).not.toHaveBeenCalled()
  })

  it('answers deduped when the durable marker says the event was processed', async () => {
    m.wasProcessed.mockResolvedValue(true)
    const res = await run(event({ id: 'cs', metadata: STANDARD_META }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.json).toHaveBeenCalledWith({ received: true, deduped: true })
    expect(m.wasProcessed).toHaveBeenCalledWith('ana@example.com', 'evt_1')
    expect(m.findEvent).not.toHaveBeenCalled()
  })

  it('marks a 200 event processed and short-circuits the retry in memory', async () => {
    const first = await run(event({ id: 'cs', metadata: STANDARD_META }, 'evt_A'))
    expect(first.json).toHaveBeenCalledWith({ received: true })
    expect(m.markProcessed).toHaveBeenCalledWith('ana@example.com', 'evt_A')
    expect(m.wasProcessed).toHaveBeenCalledTimes(1)

    const second = await run(event({ id: 'cs', metadata: STANDARD_META }, 'evt_A'))
    expect(second.status).toHaveBeenCalledTimes(1)
    expect(second.json).toHaveBeenCalledWith({ received: true, deduped: true })
    expect(m.wasProcessed).toHaveBeenCalledTimes(1)
    expect(m.createEvent).toHaveBeenCalledTimes(1)
  })

  it('does not mark an event processed when the flow failed, so a retry reprocesses it', async () => {
    m.createEvent.mockRejectedValueOnce(new Error('gcal'))
    const first = await run(event({ id: 'cs', metadata: STANDARD_META }, 'evt_F'))
    expect(first.status).toHaveBeenCalledWith(500)
    expect(m.markProcessed).not.toHaveBeenCalled()

    const second = await run(event({ id: 'cs', metadata: STANDARD_META }, 'evt_F'))
    expect(second.json).toHaveBeenCalledWith({ received: true })
    expect(m.wasProcessed).toHaveBeenCalledTimes(2)
    expect(m.createEvent).toHaveBeenCalledTimes(2)
  })

  it('still answers 200 when recording the marker fails', async () => {
    m.markProcessed.mockRejectedValue(new Error('x'))
    const res = await run(event({ id: 'cs', metadata: STANDARD_META }))
    expect(res.json).toHaveBeenCalledWith({ received: true })
  })
})

describe('webhook standard booking flow', () => {
  it('creates the event and sends both emails with the exact payloads', async () => {
    const res = await run(
      event({
        id: 'cs_std',
        amount_total: 3000,
        metadata: { ...STANDARD_META, free_hour_applied: 'true' },
      })
    )
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({ received: true })
    expect(m.findEvent).toHaveBeenCalledWith('cs_std')
    expect(m.markFree).toHaveBeenCalledWith('ana@example.com')

    const created = m.createEvent.mock.calls[0][0]
    expect(created.rescheduleToken).toMatch(/^[0-9a-f]{64}$/)
    expect(created).toStrictEqual({
      provider: 'PROVIDER',
      timezone: 'Europe/Madrid',
      bookingId: 'cs_std',
      email: 'ana@example.com',
      date: '2099-03-01',
      startTime: '10:00',
      hours: 2,
      joinUrl: 'https://teams.example/j',
      rescheduleToken: created.rescheduleToken,
      locale: 'en',
    })
    expect(m.sendOperator).toHaveBeenCalledTimes(1)
    expect(m.sendOperator).toHaveBeenCalledWith({
      clientEmail: 'ana@example.com',
      date: '2099-03-01',
      startTime: '10:00',
      hours: 2,
      amountCents: 3000,
      joinUrl: 'https://teams.example/j',
      clientName: 'Ana',
    })
    expect(m.sendClient).toHaveBeenCalledWith(
      {
        clientEmail: 'ana@example.com',
        date: '2099-03-01',
        startTime: '10:00',
        hours: 2,
        joinUrl: 'https://teams.example/j',
        locale: 'en',
      },
      undefined,
      { rescheduleToken: created.rescheduleToken }
    )
  })

  it('applies defaults for a minimal session (hours 1, no join url, no name, amount 0)', async () => {
    const res = await run(
      event({
        id: 'cs_min',
        metadata: { email: 'a@b.co', date: '2099-03-01', start_time: '09:00' },
      })
    )
    expect(res.json).toHaveBeenCalledWith({ received: true })
    const created = m.createEvent.mock.calls[0][0]
    expect(created.hours).toBe(1)
    expect(created.joinUrl).toBeNull()
    expect(created.locale).toBe('es')
    expect(m.sendOperator.mock.calls[0][0]).toStrictEqual({
      clientEmail: 'a@b.co',
      date: '2099-03-01',
      startTime: '09:00',
      hours: 1,
      amountCents: 0,
      joinUrl: null,
    })
  })

  it('normalises a non-numeric hours value to 1 everywhere', async () => {
    await run(event({ id: 'cs_h', metadata: { ...STANDARD_META, hours: 'abc' } }))
    expect(m.createEvent.mock.calls[0][0].hours).toBe(1)
    expect(m.overlap).toHaveBeenCalledWith({
      bookingId: 'cs_h',
      date: '2099-03-01',
      startTime: '10:00',
      hours: 1,
    })
    expect(m.sendOperator.mock.calls[0][0].hours).toBe(1)
    expect(m.sendClient.mock.calls[0][0].hours).toBe(1)
  })

  it('asks the slot probe about the booked range', async () => {
    await run(event({ id: 'cs_p', metadata: STANDARD_META }))
    expect(m.overlap).toHaveBeenCalledWith({
      bookingId: 'cs_p',
      date: '2099-03-01',
      startTime: '10:00',
      hours: 2,
    })
  })

  it.each([
    ['AVAILABILITY_TIMEZONE', 'America/New_York', {}],
    ['TIMEZONE', 'Asia/Tokyo', {}],
  ])('uses %s for the calendar timezone', async (name, value) => {
    process.env[name] = value
    try {
      await run(event({ id: 'cs_tz', metadata: STANDARD_META }))
      expect(m.createEvent.mock.calls[0][0].timezone).toBe(value)
    } finally {
      delete process.env[name]
    }
  })

  it('prefers AVAILABILITY_TIMEZONE over TIMEZONE', async () => {
    process.env['AVAILABILITY_TIMEZONE'] = 'America/New_York'
    process.env['TIMEZONE'] = 'Asia/Tokyo'
    await run(event({ id: 'cs_tz2', metadata: STANDARD_META }))
    expect(m.createEvent.mock.calls[0][0].timezone).toBe('America/New_York')
  })

  it('answers 500 GCAL_ERROR when the existence lookup fails', async () => {
    m.findEvent.mockRejectedValue(new Error('gcal lookup'))
    const res = await run(event({ id: 'cs', metadata: STANDARD_META }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'GCAL_ERROR', message: 'Calendar service error' },
    })
    expect(errors).toHaveBeenCalledWith('[stripe-webhook] calendar lookup failed: gcal lookup')
    expect(m.markFree).not.toHaveBeenCalled()
    expect(m.createEvent).not.toHaveBeenCalled()
  })

  it('answers 500 GCAL_ERROR and sends no email when event creation fails', async () => {
    m.createEvent.mockRejectedValue(new Error('insert failed'))
    const res = await run(event({ id: 'cs', metadata: STANDARD_META }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'GCAL_ERROR', message: 'Calendar service error' },
    })
    expect(errors).toHaveBeenCalledWith(
      '[stripe-webhook] calendar event creation failed: insert failed'
    )
    expect(m.sendOperator).not.toHaveBeenCalled()
    expect(m.sendClient).not.toHaveBeenCalled()
  })

  it('answers 500 STRIPE_ERROR and creates nothing when the free-hour mark fails', async () => {
    m.markFree.mockRejectedValue(new Error('marker down'))
    const res = await run(event({ id: 'cs', metadata: STANDARD_META }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'STRIPE_ERROR', message: 'Payment provider error' },
    })
    expect(errors).toHaveBeenCalledWith('[stripe-webhook] free-hour mark failed: marker down')
    expect(m.createEvent).not.toHaveBeenCalled()
  })

  it('answers 500 EMAIL_ERROR and skips the client email when the operator email fails', async () => {
    m.sendOperator.mockRejectedValue(new Error('resend'))
    const res = await run(event({ id: 'cs', metadata: STANDARD_META }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'EMAIL_ERROR', message: 'Email delivery failed' },
    })
    expect(errors).toHaveBeenCalledWith('[stripe-webhook] operator email failed: resend')
    expect(m.sendClient).not.toHaveBeenCalled()
  })

  it('swallows a client email failure: still 200, and logs it', async () => {
    m.sendClient.mockRejectedValue(new Error('sandbox sender'))
    const res = await run(event({ id: 'cs', metadata: STANDARD_META }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({ received: true })
    expect(errors).toHaveBeenCalledWith(
      '[stripe-webhook] client confirmation email failed: sandbox sender'
    )
  })

  it('flags a slot conflict in the operator email and the response', async () => {
    m.overlap.mockResolvedValue('other_booking')
    const res = await run(event({ id: 'cs', metadata: STANDARD_META }))
    expect(res.json).toHaveBeenCalledWith({ received: true, slotConflict: true })
    expect(m.sendOperator.mock.calls[0][0].slotConflictWith).toBe('other_booking')
  })

  it('does not block a paid booking when the slot probe fails', async () => {
    m.overlap.mockRejectedValue(new Error('probe'))
    const res = await run(event({ id: 'cs', metadata: STANDARD_META }))
    expect(res.json).toHaveBeenCalledWith({ received: true })
    expect('slotConflictWith' in m.sendOperator.mock.calls[0][0]).toBe(false)
  })

  it('flags a lost free-hour burn', async () => {
    m.markFree.mockResolvedValue({ burned: false })
    const res = await run(
      event({ id: 'cs', metadata: { ...STANDARD_META, free_hour_applied: 'true' } })
    )
    expect(res.json).toHaveBeenCalledWith({ received: true, freeHourConflict: true })
  })

  it('combines a lost burn and a slot conflict', async () => {
    m.markFree.mockResolvedValue({ burned: false })
    m.overlap.mockResolvedValue('other')
    const res = await run(
      event({ id: 'cs', metadata: { ...STANDARD_META, free_hour_applied: 'true' } })
    )
    expect(res.json).toHaveBeenCalledWith({
      received: true,
      freeHourConflict: true,
      slotConflict: true,
    })
  })

  it('does not flag a lost burn when no free hour was applied', async () => {
    m.markFree.mockResolvedValue({ burned: false })
    const res = await run(event({ id: 'cs', metadata: STANDARD_META }))
    expect(res.json).toHaveBeenCalledWith({ received: true })
  })

  it('does not flag when the free hour was applied and burned', async () => {
    const res = await run(
      event({ id: 'cs', metadata: { ...STANDARD_META, free_hour_applied: 'true' } })
    )
    expect(res.json).toHaveBeenCalledWith({ received: true })
  })

  it('does not treat free_hour_applied other than "true" as applied', async () => {
    m.markFree.mockResolvedValue({ burned: false })
    const res = await run(
      event({ id: 'cs', metadata: { ...STANDARD_META, free_hour_applied: 'false' } })
    )
    expect(res.json).toHaveBeenCalledWith({ received: true })
  })

  it('treats a missing free-hour result as burned', async () => {
    m.markFree.mockResolvedValue(undefined)
    const res = await run(
      event({ id: 'cs', metadata: { ...STANDARD_META, free_hour_applied: 'true' } })
    )
    expect(res.json).toHaveBeenCalledWith({ received: true })
  })
})

describe('webhook existing booking flow', () => {
  it('sends the operator email once and then dedups by booking', async () => {
    m.findEvent.mockResolvedValue(true)
    const first = await run(
      event({ id: 'cs_ex', amount_total: 100, metadata: STANDARD_META }, 'e1')
    )
    expect(first.status).toHaveBeenCalledTimes(1)
    expect(first.json).toHaveBeenCalledWith({ received: true, dedupedEmailSent: true })
    expect(m.createEvent).not.toHaveBeenCalled()
    expect(m.markFree).not.toHaveBeenCalled()
    expect(m.sendOperator).toHaveBeenCalledTimes(1)
    expect(m.sendOperator).toHaveBeenCalledWith({
      clientEmail: 'ana@example.com',
      date: '2099-03-01',
      startTime: '10:00',
      hours: 2,
      amountCents: 100,
      joinUrl: 'https://teams.example/j',
      clientName: 'Ana',
    })

    const second = await run(
      event({ id: 'cs_ex', amount_total: 100, metadata: STANDARD_META }, 'e2')
    )
    expect(second.status).toHaveBeenCalledTimes(1)
    expect(second.json).toHaveBeenCalledWith({ received: true, deduped: true })
    expect(m.sendOperator).toHaveBeenCalledTimes(1)
  })

  it('answers 500 EMAIL_ERROR when the operator email fails for an existing booking', async () => {
    m.findEvent.mockResolvedValue(true)
    m.sendOperator.mockRejectedValue(new Error('resend'))
    const res = await run(event({ id: 'cs_ex', metadata: STANDARD_META }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'EMAIL_ERROR', message: 'Email delivery failed' },
    })
  })
})

describe('webhook recorded billing flow', () => {
  const RECORDED = {
    recorded_billing: '1',
    email: 'ana@example.com',
    bookingId: 'bk_1',
    actual_minutes: '45',
    free_hour_applied: 'true',
  }

  it('charges: marks the free hour, mails the operator, never touches the calendar', async () => {
    const res = await run(event({ id: 'cs_rec', amount_total: 2250, metadata: RECORDED }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({ received: true, recordedBilling: true })
    expect(m.markFree).toHaveBeenCalledWith('ana@example.com')
    expect(m.findEvent).not.toHaveBeenCalled()
    expect(m.createEvent).not.toHaveBeenCalled()
    expect(m.sendOperator).toHaveBeenCalledTimes(1)
    expect(m.sendOperator).toHaveBeenCalledWith({
      clientEmail: 'ana@example.com',
      date: '',
      startTime: '',
      hours: 0,
      amountCents: 2250,
      joinUrl: null,
      kind: 'charge',
    })
  })

  it('flags a lost free-hour burn on a recorded charge', async () => {
    m.markFree.mockResolvedValue({ burned: false })
    const res = await run(event({ id: 'cs_rec', metadata: RECORDED }))
    expect(res.json).toHaveBeenCalledWith({
      received: true,
      freeHourConflict: true,
      recordedBilling: true,
    })
  })

  it('treats a missing free-hour result as burned on a recorded charge', async () => {
    m.markFree.mockResolvedValue(undefined)
    const res = await run(event({ id: 'cs_rec', metadata: RECORDED }))
    expect(res.json).toHaveBeenCalledWith({ received: true, recordedBilling: true })
  })

  it('answers 500 STRIPE_ERROR and sends nothing when the mark fails', async () => {
    m.markFree.mockRejectedValue(new Error('marker'))
    const res = await run(event({ id: 'cs_rec', metadata: RECORDED }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(m.sendOperator).not.toHaveBeenCalled()
  })

  it('answers 500 EMAIL_ERROR when the charge email fails', async () => {
    m.sendOperator.mockRejectedValue(new Error('resend'))
    const res = await run(event({ id: 'cs_rec', metadata: RECORDED }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'EMAIL_ERROR', message: 'Email delivery failed' },
    })
  })

  it('dedups a repeat of the same recorded session under a new event id', async () => {
    await run(event({ id: 'cs_rec', metadata: RECORDED }, 'evt_a'))
    const again = await run(event({ id: 'cs_rec', metadata: RECORDED }, 'evt_b'))
    expect(again.status).toHaveBeenCalledTimes(1)
    expect(again.json).toHaveBeenCalledWith({ received: true, deduped: true })
    expect(m.sendOperator).toHaveBeenCalledTimes(1)
  })

  it('does not dedup a different recorded session of the same booking', async () => {
    await run(event({ id: 'cs_rec1', metadata: RECORDED }, 'evt_a'))
    const other = await run(event({ id: 'cs_rec2', metadata: RECORDED }, 'evt_b'))
    expect(other.json).toHaveBeenCalledWith({ received: true, recordedBilling: true })
    expect(m.sendOperator).toHaveBeenCalledTimes(2)
  })

  it('uses the session id when the booking id metadata is absent', async () => {
    const noBooking: Record<string, string> = { ...RECORDED }
    delete noBooking.bookingId
    const res = await run(event({ id: 'cs_only', metadata: noBooking }))
    expect(res.json).toHaveBeenCalledWith({ received: true, recordedBilling: true })
  })

  it('rejects a recorded session without an email', async () => {
    const noEmail: Record<string, string> = { ...RECORDED }
    delete noEmail.email
    const res = await run(event({ id: 'cs_rec', metadata: noEmail }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'INVALID_METADATA', message: 'Missing booking metadata' },
    })
  })

  it('rejects a recorded session with neither booking id nor session id', async () => {
    const noBooking: Record<string, string> = { ...RECORDED }
    delete noBooking.bookingId
    const res = await run(event({ id: '', metadata: noBooking }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(m.sendOperator).not.toHaveBeenCalled()
  })

  it('does not need date or start time for a recorded session', async () => {
    const res = await run(event({ id: 'cs_rec', metadata: RECORDED }))
    expect(res.status).toHaveBeenCalledWith(200)
  })
})
