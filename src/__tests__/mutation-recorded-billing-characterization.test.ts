// Characterization of POST /api/bookings/recorded-billing: auth gate, body
// validation, reservation guards, Graph cross-check, free/paid responses and the
// Stripe checkout session it creates. Boundaries mocked: Stripe, free-hour store,
// reservation lookup, Graph duration, Resend.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const m = vi.hoisted(() => ({
  create: vi.fn(),
  freeAvailable: vi.fn(),
  findReservation: vi.fn(),
  recordedMinutes: vi.fn(),
  sendLink: vi.fn(),
}))

vi.mock('../domain/stripeClient', () => ({
  getStripe: () => ({ checkout: { sessions: { create: m.create } } }),
}))
vi.mock('../domain/freeHour', () => ({ isFreeHourAvailable: m.freeAvailable }))
vi.mock('../domain/bookingLookup', () => ({ findReservation: m.findReservation }))
vi.mock('../domain/meetingDuration', () => ({ getRecordedMinutes: m.recordedMinutes }))
vi.mock('../domain/email', () => ({ sendPaymentLinkEmail: m.sendLink }))

import handler from '../../api/bookings/recorded-billing'

function makeRes() {
  return { status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() } as any
}

const OK_BODY = { bookingId: 'bk_1', email: 'ana@example.com', actualMinutes: 30 }

function req(over: Record<string, unknown> = {}) {
  return {
    method: 'POST',
    headers: { authorization: 'Bearer tok' },
    body: OK_BODY,
    ...over,
  } as any
}

async function call(r = req()) {
  const res = makeRes()
  await handler(r, res)
  return res
}

const saved = {
  token: process.env['RECORDED_BILLING_TOKEN'],
  billing: process.env['BILLING_ENABLED'],
}
let errors: ReturnType<typeof vi.spyOn>
let warns: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  vi.resetAllMocks()
  process.env['RECORDED_BILLING_TOKEN'] = 'tok'
  delete process.env['BILLING_ENABLED']
  m.findReservation.mockResolvedValue({
    quotedHours: 1,
    date: '2099-03-01',
    startTime: '10:00',
    joinUrl: null,
    email: 'ana@example.com',
  })
  m.freeAvailable.mockResolvedValue(false)
  m.recordedMinutes.mockResolvedValue(null)
  m.create.mockResolvedValue({ id: 'cs_1', url: 'https://checkout.stripe.com/cs_1' })
  m.sendLink.mockResolvedValue(undefined)
  errors = vi.spyOn(console, 'error').mockImplementation(() => {})
  warns = vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  errors.mockRestore()
  warns.mockRestore()
  for (const [k, v] of [
    ['RECORDED_BILLING_TOKEN', saved.token],
    ['BILLING_ENABLED', saved.billing],
  ] as const) {
    if (v === undefined) delete process.env[k]
    else process.env[k] = v
  }
})

describe('recorded billing preflight', () => {
  it('answers 405 for a non-POST and does nothing else', async () => {
    const res = await call(req({ method: 'GET' }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(405)
    expect(m.findReservation).not.toHaveBeenCalled()
  })

  it('answers 503 when no token is configured', async () => {
    delete process.env['RECORDED_BILLING_TOKEN']
    const res = await call()
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(503)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'NOT_CONFIGURED', message: 'Recorded billing is not configured' },
    })
  })

  it.each([
    ['no headers', undefined],
    ['no authorization header', {}],
    ['a non-string header', { authorization: ['Bearer tok'] }],
    ['a header without the Bearer prefix', { authorization: 'tok' }],
    ['a different scheme of the same length', { authorization: 'Xearer tok' }],
    ['a wrong token of equal length', { authorization: 'Bearer tom' }],
    ['a wrong token of different length', { authorization: 'Bearer token-longer' }],
    ['an empty bearer token', { authorization: 'Bearer ' }],
  ])('answers 401 for %s', async (_n, headers) => {
    const res = await call(req({ headers }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(401)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'UNAUTHORIZED', message: 'Unauthorized' },
    })
    expect(m.findReservation).not.toHaveBeenCalled()
  })

  it('answers 200 "free" without touching Stripe when billing is disabled', async () => {
    process.env['BILLING_ENABLED'] = 'false'
    const res = await call()
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({
      amountCents: 0,
      billableMinutes: 0,
      freeMinutes: 0,
      checkoutUrl: null,
      billingDisabled: true,
    })
    expect(m.create).not.toHaveBeenCalled()
    expect(m.findReservation).not.toHaveBeenCalled()
  })
})

describe('recorded billing body validation', () => {
  it.each([
    ['an undefined body', undefined],
    ['a null body', null],
    ['a missing bookingId', { email: 'a@b.co', actualMinutes: 30 }],
    ['a numeric bookingId', { bookingId: 123, email: 'a@b.co', actualMinutes: 30 }],
    ['a whitespace bookingId', { bookingId: '   ', email: 'a@b.co', actualMinutes: 30 }],
  ])('answers 400 INVALID_BOOKING_ID for %s', async (_n, body) => {
    const res = await call(req({ body }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'INVALID_BOOKING_ID', message: 'bookingId is required' },
    })
    expect(m.findReservation).not.toHaveBeenCalled()
  })

  it.each([
    ['a missing email', { bookingId: 'bk_1', actualMinutes: 30 }],
    ['a numeric email', { bookingId: 'bk_1', email: 42, actualMinutes: 30 }],
    ['a whitespace email', { bookingId: 'bk_1', email: '   ', actualMinutes: 30 }],
    ['a malformed email', { bookingId: 'bk_1', email: 'not-an-email', actualMinutes: 30 }],
  ])('answers 400 INVALID_EMAIL for %s', async (_n, body) => {
    const res = await call(req({ body }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'INVALID_EMAIL', message: 'Invalid email' },
    })
    expect(m.findReservation).not.toHaveBeenCalled()
  })

  it.each([
    ['a string', 'x', 'actualMinutes must be an integer'],
    ['a fraction', 1.5, 'actualMinutes must be an integer'],
    ['zero', 0, 'actualMinutes must be > 0'],
    ['over eight hours', 481, 'actualMinutes must be at most 480 (8 hours)'],
  ])('answers 400 INVALID_DURATION for %s', async (_n, actualMinutes, message) => {
    const res = await call(req({ body: { ...OK_BODY, actualMinutes } }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({ error: { code: 'INVALID_DURATION', message } })
    expect(m.findReservation).not.toHaveBeenCalled()
  })

  it('trims bookingId and email before use', async () => {
    await call(
      req({ body: { bookingId: '  bk_9  ', email: '  ana@example.com ', actualMinutes: 30 } })
    )
    expect(m.findReservation).toHaveBeenCalledWith('bk_9')
    expect(m.freeAvailable).toHaveBeenCalledWith('ana@example.com')
    expect(m.create.mock.calls[0][0].customer_email).toBe('ana@example.com')
    expect(m.create.mock.calls[0][0].metadata.bookingId).toBe('bk_9')
  })
})

describe('recorded billing reservation guards', () => {
  it('answers 404 for an unknown booking', async () => {
    m.findReservation.mockResolvedValue(null)
    const res = await call()
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'BOOKING_NOT_FOUND', message: 'Unknown bookingId' },
    })
    expect(m.create).not.toHaveBeenCalled()
  })

  it('answers 409 when the minutes exceed the booking plus grace', async () => {
    const res = await call(req({ body: { ...OK_BODY, actualMinutes: 76 } }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(409)
    expect(res.json).toHaveBeenCalledWith({
      error: {
        code: 'MINUTES_EXCEED_BOOKING',
        message: 'actualMinutes exceeds the booked 1h plus 15min grace',
      },
    })
    expect(m.create).not.toHaveBeenCalled()
  })

  it('accepts exactly the booked time plus grace', async () => {
    const res = await call(req({ body: { ...OK_BODY, actualMinutes: 75 } }))
    expect(res.status).toHaveBeenCalledWith(200)
  })

  it('does not ask Graph when the reservation has no join url', async () => {
    await call()
    expect(m.recordedMinutes).not.toHaveBeenCalled()
  })

  it('answers 500 STRIPE_ERROR when the free-hour lookup fails', async () => {
    m.freeAvailable.mockRejectedValue(new Error('store down'))
    const res = await call()
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'STRIPE_ERROR', message: 'Payment provider error. Please try again later.' },
    })
    expect(errors).toHaveBeenCalledWith('[recorded-billing] free-hour lookup failed: store down')
    expect(m.create).not.toHaveBeenCalled()
  })
})

describe('recorded billing Graph cross-check', () => {
  beforeEach(() => {
    m.findReservation.mockResolvedValue({
      quotedHours: 1,
      date: '2099-03-01',
      startTime: '10:00',
      joinUrl: 'https://teams.example/j',
      email: 'ana@example.com',
    })
  })

  it.each([
    ['null observation', 30, null],
    ['difference of exactly the tolerance', 30, 40],
    ['small difference with observed above submitted', 30, 31],
    ['small difference with observed below submitted', 30, 29],
  ])('reports no mismatch for a %s', async (_n, submitted, observed) => {
    m.recordedMinutes.mockResolvedValue(observed)
    const res = await call(req({ body: { ...OK_BODY, actualMinutes: submitted } }))
    expect(m.recordedMinutes).toHaveBeenCalledWith('https://teams.example/j')
    expect(res.json.mock.calls[0][0]).not.toHaveProperty('durationMismatch')
    expect(warns).not.toHaveBeenCalled()
  })

  it('reports a mismatch beyond the tolerance and warns', async () => {
    m.recordedMinutes.mockResolvedValue(41)
    const res = await call(req({ body: { ...OK_BODY, actualMinutes: 30 } }))
    expect(res.json.mock.calls[0][0].durationMismatch).toStrictEqual({
      submitted: 30,
      observed: 41,
    })
    expect(warns).toHaveBeenCalledWith(
      '[recorded-billing] duration mismatch: submitted=30 observed=41'
    )
  })

  it('reports a mismatch when observed is far below submitted', async () => {
    m.recordedMinutes.mockResolvedValue(10)
    const res = await call(req({ body: { ...OK_BODY, actualMinutes: 30 } }))
    expect(res.json.mock.calls[0][0].durationMismatch).toStrictEqual({
      submitted: 30,
      observed: 10,
    })
  })
})

describe('recorded billing free response', () => {
  it('answers the free body when the free hour covers the meeting', async () => {
    m.freeAvailable.mockResolvedValue(true)
    const res = await call(req({ body: { ...OK_BODY, actualMinutes: 45 } }))
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({
      amountCents: 0,
      billableMinutes: 0,
      freeMinutes: 60,
      checkoutUrl: null,
      freeHourApplied: true,
    })
    expect(m.create).not.toHaveBeenCalled()
    expect(m.sendLink).not.toHaveBeenCalled()
  })

  it('treats exactly the free hour as free (amount 0)', async () => {
    m.freeAvailable.mockResolvedValue(true)
    const res = await call(req({ body: { ...OK_BODY, actualMinutes: 60 } }))
    expect(res.json).toHaveBeenCalledWith({
      amountCents: 0,
      billableMinutes: 0,
      freeMinutes: 60,
      checkoutUrl: null,
      freeHourApplied: true,
    })
    expect(m.create).not.toHaveBeenCalled()
  })

  it('carries a duration mismatch on the free body too', async () => {
    m.freeAvailable.mockResolvedValue(true)
    m.findReservation.mockResolvedValue({
      quotedHours: 1,
      date: '2099-03-01',
      startTime: '10:00',
      joinUrl: 'https://teams.example/j',
      email: 'ana@example.com',
    })
    m.recordedMinutes.mockResolvedValue(5)
    const res = await call(req({ body: { ...OK_BODY, actualMinutes: 45 } }))
    expect(res.json).toHaveBeenCalledWith({
      amountCents: 0,
      billableMinutes: 0,
      freeMinutes: 60,
      checkoutUrl: null,
      freeHourApplied: true,
      durationMismatch: { submitted: 45, observed: 5 },
    })
  })
})

describe('recorded billing paid response', () => {
  it('creates the exact checkout session and answers with its url', async () => {
    const res = await call()
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({
      amountCents: 1500,
      billableMinutes: 30,
      freeMinutes: 0,
      checkoutUrl: 'https://checkout.stripe.com/cs_1',
      sessionId: 'cs_1',
    })
    expect(m.create).toHaveBeenCalledTimes(1)
    expect(m.create.mock.calls[0][0]).toStrictEqual({
      mode: 'payment',
      managed_payments: { enabled: false },
      automatic_tax: { enabled: true },
      currency: 'eur',
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: {
              name: 'RexiAI recorded 30min (30min billable)',
              tax_code: 'txcd_20060048',
            },
            unit_amount: 1500,
          },
          quantity: 1,
        },
      ],
      customer_email: 'ana@example.com',
      metadata: {
        email: 'ana@example.com',
        bookingId: 'bk_1',
        actual_minutes: '30',
        billable_minutes: '30',
        free_hour_applied: 'false',
        recorded_billing: '1',
      },
      success_url: 'https://example.com/booking/success',
      cancel_url: 'https://example.com/booking/cancel',
    })
  })

  it('derives the return urls from the request host and protocol', async () => {
    await call(
      req({
        headers: { authorization: 'Bearer tok', host: 'app.rexi.ai', 'x-forwarded-proto': 'http' },
      })
    )
    const params = m.create.mock.calls[0][0]
    expect(params.success_url).toBe('http://app.rexi.ai/booking/success')
    expect(params.cancel_url).toBe('http://app.rexi.ai/booking/cancel')
  })

  it('defaults the protocol to https for a given host', async () => {
    await call(req({ headers: { authorization: 'Bearer tok', host: 'app.rexi.ai' } }))
    expect(m.create.mock.calls[0][0].success_url).toBe('https://app.rexi.ai/booking/success')
  })

  it('bills only the minutes beyond the free hour', async () => {
    m.freeAvailable.mockResolvedValue(true)
    m.findReservation.mockResolvedValue({
      quotedHours: 2,
      date: '2099-03-01',
      startTime: '10:00',
      joinUrl: null,
      email: 'ana@example.com',
    })
    const res = await call(req({ body: { ...OK_BODY, actualMinutes: 90 } }))
    expect(res.json).toHaveBeenCalledWith({
      amountCents: 1500,
      billableMinutes: 30,
      freeMinutes: 60,
      checkoutUrl: 'https://checkout.stripe.com/cs_1',
      sessionId: 'cs_1',
    })
    const params = m.create.mock.calls[0][0]
    expect(params.metadata.free_hour_applied).toBe('true')
    expect(params.metadata.billable_minutes).toBe('30')
    expect(params.line_items[0].price_data.product_data.name).toBe(
      'RexiAI recorded 90min (30min billable)'
    )
  })

  it('emails the payment link to the customer', async () => {
    await call()
    expect(m.sendLink).toHaveBeenCalledWith({
      clientEmail: 'ana@example.com',
      amountCents: 1500,
      checkoutUrl: 'https://checkout.stripe.com/cs_1',
      billableMinutes: 30,
    })
  })

  it('still answers 200 when the payment-link email fails, and warns', async () => {
    m.sendLink.mockRejectedValue(new Error('no domain'))
    const res = await call()
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(warns).toHaveBeenCalledWith('[recorded-billing] payment-link email failed: no domain')
  })

  it('answers 500 STRIPE_ERROR, logs and sends no email when session creation fails', async () => {
    m.create.mockRejectedValue(new Error('stripe down'))
    const res = await call()
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'STRIPE_ERROR', message: 'Payment provider error. Please try again later.' },
    })
    expect(errors).toHaveBeenCalledWith('[recorded-billing] checkout creation failed: stripe down')
    expect(m.sendLink).not.toHaveBeenCalled()
  })

  it('carries a duration mismatch on the paid body', async () => {
    m.findReservation.mockResolvedValue({
      quotedHours: 1,
      date: '2099-03-01',
      startTime: '10:00',
      joinUrl: 'https://teams.example/j',
      email: 'ana@example.com',
    })
    m.recordedMinutes.mockResolvedValue(50)
    const res = await call()
    expect(res.json).toHaveBeenCalledWith({
      amountCents: 1500,
      billableMinutes: 30,
      freeMinutes: 0,
      checkoutUrl: 'https://checkout.stripe.com/cs_1',
      sessionId: 'cs_1',
      durationMismatch: { submitted: 30, observed: 50 },
    })
  })
})
