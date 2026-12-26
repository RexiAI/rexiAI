import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

const m = vi.hoisted(() => ({
  loadConfig: vi.fn(),
  freeHour: vi.fn(),
  markFree: vi.fn(),
  construct: vi.fn(),
  find: vi.fn(),
  createEvent: vi.fn(),
  overlap: vi.fn(),
  sendEmail: vi.fn(),
  sendClient: vi.fn(),
  reservation: vi.fn(),
  stripeCreate: vi.fn(),
}))

vi.mock('../domain/availability', async (orig) => ({
  ...(await orig<typeof import('../domain/availability')>()),
  loadAvailabilityConfig: m.loadConfig,
}))
vi.mock('../domain/freeHour', () => ({
  isFreeHourAvailable: m.freeHour,
  markFreeHourUsed: m.markFree,
}))
vi.mock('../domain/bookingLookup', () => ({ findReservation: m.reservation }))
vi.mock('../domain/meetingDuration', () => ({ getRecordedMinutes: vi.fn() }))
vi.mock('../domain/microsoftGraph', () => ({
  microsoftGraph: {
    createEvent: m.createEvent,
    findEventByBookingId: m.find,
    findOverlappingBookingId: m.overlap,
    getBusyIntervals: vi.fn(),
  },
}))
vi.mock('../domain/email', () => ({
  sendOperatorEmail: m.sendEmail,
  sendClientEmail: m.sendClient,
  sendPaymentLinkEmail: vi.fn(),
}))
vi.mock('stripe', () => ({
  default: vi.fn(function (this: unknown) {
    return {
      webhooks: { constructEvent: m.construct },
      customers: { list: vi.fn(), create: vi.fn(), update: vi.fn() },
      checkout: { sessions: { create: m.stripeCreate } },
    }
  }),
}))

import availability from '../../api/availability'
import { loadConfigOrError } from '../../api/_lib/bookingsConfig'
import { createCheckout } from '../../api/bookings/checkout'
import recordedBilling from '../../api/bookings/recorded-billing'
import webhook, { _resetEmailSent } from '../../api/stripe-webhook'

type Captured = { status: number; body: any }
function fakeRes() {
  const out: Captured = { status: 0, body: undefined }
  const res: any = {
    status(c: number) {
      out.status = c
      return res
    },
    json(b: unknown) {
      out.body = b
      return res
    },
  }
  return { res, out }
}

const futureDate = '2999-01-04'
let errSpy: ReturnType<typeof vi.spyOn>
let warnSpy: ReturnType<typeof vi.spyOn>

function logged(sentinel: string): boolean {
  return [...errSpy.mock.calls, ...warnSpy.mock.calls].some((c) => String(c[0]).includes(sentinel))
}

describe('AC-027 api security', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    _resetEmailSent()
    errSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined)
    process.env['STRIPE_SECRET_KEY'] = 'sk_test'
    process.env['STRIPE_WEBHOOK_SECRET'] = 'whsec_test'
    process.env['RECORDED_BILLING_TOKEN'] = 'tok'
    m.find.mockResolvedValue(false)
    m.markFree.mockResolvedValue(undefined)
    m.overlap.mockResolvedValue(null)
    m.sendEmail.mockResolvedValue(undefined)
    m.sendClient.mockResolvedValue(undefined)
    m.createEvent.mockResolvedValue({ alreadyExists: false })
  })
  afterEach(() => {
    errSpy.mockRestore()
    warnSpy.mockRestore()
  })

  it('AC-027-03: availability and config return static CONFIG_ERROR', async () => {
    m.loadConfig.mockImplementation(() => {
      throw new Error('UPSTREAM_SENTINEL_AVAILABILITY')
    })
    const a = fakeRes()
    await availability({ method: 'GET', query: { date: futureDate }, headers: {} } as any, a.res)
    expect(a.out.status).toBe(500)
    expect(a.out.body.error.code).toBe('CONFIG_ERROR')
    expect(a.out.body.error.message).toBeTruthy()
    expect(JSON.stringify(a.out.body)).not.toContain('UPSTREAM_SENTINEL_AVAILABILITY')
    expect(logged('UPSTREAM_SENTINEL_AVAILABILITY')).toBe(true)

    errSpy.mockClear()
    const c = fakeRes()
    loadConfigOrError(c.res)
    expect(c.out.status).toBe(500)
    expect(c.out.body.error.code).toBe('CONFIG_ERROR')
    expect(JSON.stringify(c.out.body)).not.toContain('UPSTREAM_SENTINEL_AVAILABILITY')
    expect(logged('UPSTREAM_SENTINEL_AVAILABILITY')).toBe(true)
  })

  it('AC-027-04: checkout returns static STRIPE_ERROR for free-hour and session failures', async () => {
    const base = {
      name: 'A',
      email: 'a@example.com',
      date: futureDate,
      startTime: '10:00',
      hours: 1,
      req: { headers: { host: 'x.test' } } as any,
    }
    m.freeHour.mockRejectedValue(new Error('UPSTREAM_SENTINEL_STRIPE'))
    const r1 = fakeRes()
    await createCheckout({ ...base, res: r1.res })
    expect(r1.out.status).toBe(500)
    expect(r1.out.body.error.code).toBe('STRIPE_ERROR')
    expect(JSON.stringify(r1.out.body)).not.toContain('UPSTREAM_SENTINEL_STRIPE')
    expect(logged('UPSTREAM_SENTINEL_STRIPE')).toBe(true)

    errSpy.mockClear()
    m.freeHour.mockResolvedValue(false)
    m.stripeCreate.mockRejectedValue(new Error('UPSTREAM_SENTINEL_STRIPE'))
    const r2 = fakeRes()
    await createCheckout({ ...base, res: r2.res })
    expect(r2.out.status).toBe(500)
    expect(r2.out.body.error.code).toBe('STRIPE_ERROR')
    expect(r2.out.body.error.message).toBeTruthy()
    expect(JSON.stringify(r2.out.body)).not.toContain('UPSTREAM_SENTINEL_STRIPE')
    expect(logged('UPSTREAM_SENTINEL_STRIPE')).toBe(true)
  })

  it('AC-027-04: recorded-billing returns static STRIPE_ERROR', async () => {
    m.reservation.mockResolvedValue({ quotedHours: 1, joinUrl: null })
    m.freeHour.mockRejectedValue(new Error('UPSTREAM_SENTINEL_STRIPE'))
    const r = fakeRes()
    await recordedBilling(
      {
        method: 'POST',
        headers: { authorization: 'Bearer tok' },
        body: { bookingId: 'cs_1', email: 'a@example.com', actualMinutes: 30 },
      } as any,
      r.res
    )
    expect(r.out.status).toBe(500)
    expect(r.out.body.error.code).toBe('STRIPE_ERROR')
    expect(JSON.stringify(r.out.body)).not.toContain('UPSTREAM_SENTINEL_STRIPE')
    expect(logged('UPSTREAM_SENTINEL_STRIPE')).toBe(true)
  })

  function event() {
    return {
      id: 'evt_1',
      type: 'checkout.session.completed',
      data: {
        object: {
          id: 'cs_1',
          customer_email: 'c@example.com',
          metadata: { email: 'c@example.com', date: '2999-03-01', start_time: '10:00', hours: '1' },
          amount_total: 0,
        },
      },
    }
  }
  const post = (sig: string | undefined) =>
    ({ method: 'POST', headers: sig ? { 'stripe-signature': sig } : {}, body: '{}' }) as any

  it('AC-027-05: webhook calendar, email and stripe failures are static', async () => {
    m.construct.mockReturnValue(event())
    const cases: Array<[() => void, string]> = [
      [() => m.find.mockRejectedValue(new Error('UPSTREAM_SENTINEL_WEBHOOK')), 'GCAL_ERROR'],
      [() => m.createEvent.mockRejectedValue(new Error('UPSTREAM_SENTINEL_WEBHOOK')), 'GCAL_ERROR'],
      [() => m.sendEmail.mockRejectedValue(new Error('UPSTREAM_SENTINEL_WEBHOOK')), 'EMAIL_ERROR'],
      [() => m.markFree.mockRejectedValue(new Error('UPSTREAM_SENTINEL_WEBHOOK')), 'STRIPE_ERROR'],
    ]
    for (const [arm, code] of cases) {
      vi.clearAllMocks()
      _resetEmailSent()
      m.find.mockResolvedValue(false)
      m.markFree.mockResolvedValue(undefined)
      m.overlap.mockResolvedValue(null)
      m.sendEmail.mockResolvedValue(undefined)
      m.createEvent.mockResolvedValue({ alreadyExists: false })
      m.construct.mockReturnValue(event())
      arm()
      const r = fakeRes()
      await webhook(post('sig'), r.res)
      expect(r.out.status).toBe(500)
      expect(r.out.body.error.code).toBe(code)
      expect(r.out.body.error.message).toBeTruthy()
      expect(JSON.stringify(r.out.body)).not.toContain('UPSTREAM_SENTINEL_WEBHOOK')
      expect(logged('UPSTREAM_SENTINEL_WEBHOOK')).toBe(true)
    }
  })

  it('AC-027-06: unset or blank webhook secret fails closed with 503 and no side effects', async () => {
    for (const v of [undefined, '', '   ']) {
      if (v === undefined) delete process.env['STRIPE_WEBHOOK_SECRET']
      else process.env['STRIPE_WEBHOOK_SECRET'] = v
      const r = fakeRes()
      await webhook(post('sig'), r.res)
      expect(r.out.status).toBe(503)
      expect(r.out.body.error.code).toBe('NOT_CONFIGURED')
      expect(r.out.body.error.message).toBeTruthy()
    }
    expect(m.construct).not.toHaveBeenCalled()
    expect(m.createEvent).not.toHaveBeenCalled()
    expect(m.sendEmail).not.toHaveBeenCalled()
    expect(m.markFree).not.toHaveBeenCalled()
  })

  it('AC-027-07: missing or invalid signature is 400 INVALID_SIGNATURE, static, no side effects', async () => {
    const r1 = fakeRes()
    await webhook(post(undefined), r1.res)
    expect(r1.out.status).toBe(400)
    expect(r1.out.body.error.code).toBe('INVALID_SIGNATURE')

    m.construct.mockImplementation(() => {
      throw new Error('WEBHOOK_SENTINEL')
    })
    const r2 = fakeRes()
    await webhook(post('bad'), r2.res)
    expect(r2.out.status).toBe(400)
    expect(r2.out.body.error.code).toBe('INVALID_SIGNATURE')
    expect(JSON.stringify(r2.out.body)).not.toContain('WEBHOOK_SENTINEL')
    expect(logged('WEBHOOK_SENTINEL')).toBe(true)
    expect(m.createEvent).not.toHaveBeenCalled()
    expect(m.sendEmail).not.toHaveBeenCalled()
    expect(m.markFree).not.toHaveBeenCalled()
  })

  it('AC-027-08: valid event still processes; recorded-billing stays fail-closed', async () => {
    m.construct.mockReturnValue(event())
    const ok = fakeRes()
    await webhook(post('sig'), ok.res)
    expect(ok.out.status).toBe(200)

    delete process.env['RECORDED_BILLING_TOKEN']
    const r1 = fakeRes()
    await recordedBilling({ method: 'POST', headers: {}, body: {} } as any, r1.res)
    expect(r1.out.status).toBe(503)
    expect(r1.out.body.error.code).toBe('NOT_CONFIGURED')

    process.env['RECORDED_BILLING_TOKEN'] = 'tok'
    const r2 = fakeRes()
    await recordedBilling(
      { method: 'POST', headers: { authorization: 'Bearer wrong' }, body: {} } as any,
      r2.res
    )
    expect(r2.out.status).toBe(401)
    expect(r2.out.body.error.code).toBe('UNAUTHORIZED')
    expect(m.stripeCreate).not.toHaveBeenCalled()
  })
})
