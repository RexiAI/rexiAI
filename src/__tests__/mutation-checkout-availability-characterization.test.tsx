// Characterization of checkout session creation, GET /api/availability, the
// bookings config guard and the Pricing section's variants.
// Boundaries mocked: Stripe, free-hour store, availability config, calendar busy list.
import { render } from '@testing-library/react'
import { createElement } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const m = vi.hoisted(() => ({
  create: vi.fn(),
  freeAvailable: vi.fn(),
  loadConfig: vi.fn(),
  computeSlots: vi.fn(),
  busy: vi.fn(),
}))

vi.mock('../domain/stripeClient', () => ({
  getStripe: () => ({ checkout: { sessions: { create: m.create } } }),
}))
vi.mock('../domain/freeHour', () => ({ isFreeHourAvailable: m.freeAvailable }))
vi.mock('../domain/availability', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../domain/availability')>()
  return { ...actual, loadAvailabilityConfig: m.loadConfig, computeSlotsForDate: m.computeSlots }
})
vi.mock('../domain/calendar', () => ({ getBusyIntervals: m.busy }))

import availability, { filterSlotsByBusy, getBusyIntervals } from '../../api/availability'
import { createCheckout } from '../../api/bookings/checkout'
import { loadConfigOrError } from '../../api/_lib/bookingsConfig'
import { Pricing } from '../components/Pricing'
import { madridToUtc } from '../domain/time'
import { I18nProvider } from '../i18n/I18nContext'

function makeRes() {
  return { status: vi.fn().mockReturnThis(), json: vi.fn().mockReturnThis() } as any
}

let errors: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  vi.resetAllMocks()
  errors = vi.spyOn(console, 'error').mockImplementation(() => {})
  m.freeAvailable.mockResolvedValue(true)
  m.create.mockResolvedValue({ id: 'cs_1', url: 'https://checkout.stripe.com/x' })
  m.loadConfig.mockReturnValue({ timezone: 'Europe/Madrid' })
  m.computeSlots.mockReturnValue(['09:00', '10:00', '11:00'])
  m.busy.mockResolvedValue([])
})

describe('checkout session creation', () => {
  const INPUT = {
    name: 'Ana López',
    email: 'ana@example.com',
    date: '2099-03-01',
    startTime: '10:00',
    hours: 2,
  }
  const REQ = { method: 'POST', headers: {} } as any

  it('creates the exact reservation session', async () => {
    const res = makeRes()
    const session = await createCheckout({ ...INPUT, req: REQ, res })
    expect(session).toStrictEqual({ id: 'cs_1', url: 'https://checkout.stripe.com/x' })
    expect(m.freeAvailable).toHaveBeenCalledWith('ana@example.com')
    expect(m.create.mock.calls[0][0]).toStrictEqual({
      mode: 'payment',
      managed_payments: { enabled: false },
      automatic_tax: { enabled: true },
      currency: 'eur',
      line_items: [
        {
          price_data: {
            currency: 'eur',
            product_data: { name: 'Booking 2099-03-01 10:00 (2h)', tax_code: 'txcd_20060048' },
            unit_amount: 0,
          },
          quantity: 1,
        },
      ],
      customer_email: 'ana@example.com',
      metadata: {
        name: 'Ana López',
        email: 'ana@example.com',
        date: '2099-03-01',
        start_time: '10:00',
        hours: '2',
        quoted_hours: '2',
        reservation: '1',
        free_hour_applied: 'true',
      },
      success_url: 'https://example.com/booking/success',
      cancel_url: 'https://example.com/booking/cancel',
    })
    expect(res.status).not.toHaveBeenCalled()
  })

  it('records an unavailable free hour as free_hour_applied=false', async () => {
    m.freeAvailable.mockResolvedValue(false)
    await createCheckout({ ...INPUT, req: REQ, res: makeRes() })
    expect(m.create.mock.calls[0][0].metadata.free_hour_applied).toBe('false')
  })

  it('adds join_url and locale metadata only when present', async () => {
    await createCheckout({
      ...INPUT,
      joinUrl: 'https://teams.example/j',
      locale: 'en',
      req: REQ,
      res: makeRes(),
    })
    const meta = m.create.mock.calls[0][0].metadata
    expect(meta['join_url']).toBe('https://teams.example/j')
    expect(meta['locale']).toBe('en')
  })

  it('omits join_url and locale metadata when absent or null', async () => {
    await createCheckout({ ...INPUT, joinUrl: null, req: REQ, res: makeRes() })
    const meta = m.create.mock.calls[0][0].metadata
    expect('join_url' in meta).toBe(false)
    expect('locale' in meta).toBe(false)
  })

  it('builds return urls from the host and forwarded protocol', async () => {
    await createCheckout({
      ...INPUT,
      req: { method: 'POST', headers: { host: 'app.rexi.ai', 'x-forwarded-proto': 'http' } } as any,
      res: makeRes(),
    })
    const params = m.create.mock.calls[0][0]
    expect(params.success_url).toBe('http://app.rexi.ai/booking/success')
    expect(params.cancel_url).toBe('http://app.rexi.ai/booking/cancel')
  })

  it('defaults the protocol to https for a given host', async () => {
    await createCheckout({
      ...INPUT,
      req: { method: 'POST', headers: { host: 'app.rexi.ai' } } as any,
      res: makeRes(),
    })
    expect(m.create.mock.calls[0][0].success_url).toBe('https://app.rexi.ai/booking/success')
  })

  it('works when the request has no headers at all', async () => {
    const session = await createCheckout({
      ...INPUT,
      req: { method: 'POST' } as any,
      res: makeRes(),
    })
    expect(session).not.toBeNull()
    expect(m.create.mock.calls[0][0].success_url).toBe('https://example.com/booking/success')
  })

  it.each([
    [0, 'duration must be at least 1 hour'],
    [5, 'duration may be at most 4 hours'],
    [1.5, 'durations must be whole hours'],
  ])('rejects %s hours with 400 and no Stripe call', async (hours, message) => {
    const res = makeRes()
    const session = await createCheckout({ ...INPUT, hours, req: REQ, res })
    expect(session).toBeNull()
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({ error: { code: 'INVALID_DURATION', message } })
    expect(m.create).not.toHaveBeenCalled()
  })

  it('answers 500 and returns null when the free-hour lookup fails', async () => {
    m.freeAvailable.mockRejectedValue(new Error('store'))
    const res = makeRes()
    const session = await createCheckout({ ...INPUT, req: REQ, res })
    expect(session).toBeNull()
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'STRIPE_ERROR', message: 'Payment provider error. Please try again later.' },
    })
    expect(errors).toHaveBeenCalledWith('[checkout] free-hour lookup failed: store')
    expect(m.create).not.toHaveBeenCalled()
  })

  it('answers 500 and returns null when Stripe fails', async () => {
    m.create.mockRejectedValue(new Error('stripe'))
    const res = makeRes()
    const session = await createCheckout({ ...INPUT, req: REQ, res })
    expect(session).toBeNull()
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(errors).toHaveBeenCalledWith('[checkout] session creation failed: stripe')
  })
})

describe('GET /api/availability', () => {
  async function get(query: Record<string, string> | undefined, method = 'GET') {
    const res = makeRes()
    await availability({ method, query } as any, res)
    return res
  }

  it('answers 405 for a non-GET and does nothing else', async () => {
    const res = await get({ date: '2099-03-01' }, 'POST')
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(405)
    expect(m.loadConfig).not.toHaveBeenCalled()
  })

  it.each([
    ['no query', undefined],
    ['an empty date', { date: '' }],
  ])('answers 400 MISSING_DATE for %s', async (_n, query) => {
    const res = await get(query)
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'MISSING_DATE', message: 'Missing date parameter' },
    })
    expect(m.loadConfig).not.toHaveBeenCalled()
  })

  it.each(['2099-1-01', '20990101', '2099-01-01x', 'x2099-01-01', '2099-13-01', '2099-02-30'])(
    'answers 400 INVALID_DATE for %s',
    async (date) => {
      const res = await get({ date })
      expect(res.status).toHaveBeenCalledTimes(1)
      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith({
        error: { code: 'INVALID_DATE', message: 'Invalid date format, expected YYYY-MM-DD' },
      })
      expect(m.loadConfig).not.toHaveBeenCalled()
    }
  )

  it('answers 400 PAST_DATE for a past date', async () => {
    const res = await get({ date: '2000-01-01' })
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'PAST_DATE', message: 'Date is in the past' },
    })
  })

  it('answers 500 CONFIG_ERROR and logs when the config cannot load', async () => {
    m.loadConfig.mockImplementation(() => {
      throw new Error('no yaml')
    })
    const res = await get({ date: '2099-03-01' })
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'CONFIG_ERROR', message: 'Availability is temporarily unavailable' },
    })
    expect(errors).toHaveBeenCalledWith('[availability] config load failed: no yaml')
  })

  it('answers the open slots for a valid future date', async () => {
    const res = await get({ date: '2099-03-01' })
    expect(res.status).toHaveBeenCalledTimes(1)
    expect(res.status).toHaveBeenCalledWith(200)
    expect(res.json).toHaveBeenCalledWith({
      date: '2099-03-01',
      slots: ['09:00', '10:00', '11:00'],
    })
    expect(m.computeSlots).toHaveBeenCalledWith({ timezone: 'Europe/Madrid' }, '2099-03-01')
    expect(m.busy).toHaveBeenCalledWith('2099-03-01', 'Europe/Madrid')
  })

  it('removes slots the calendar reports busy', async () => {
    m.busy.mockResolvedValue([
      { start: madridToUtc('2099-03-01', '10:00'), end: madridToUtc('2099-03-01', '11:00') },
    ])
    const res = await get({ date: '2099-03-01' })
    expect(res.json).toHaveBeenCalledWith({ date: '2099-03-01', slots: ['09:00', '11:00'] })
  })

  it('degrades to all slots when the calendar is down', async () => {
    m.busy.mockRejectedValue(new Error('calendar down'))
    const res = await get({ date: '2099-03-01' })
    expect(res.json).toHaveBeenCalledWith({
      date: '2099-03-01',
      slots: ['09:00', '10:00', '11:00'],
    })
  })

  it('getBusyIntervals resolves to an empty list on a calendar failure', async () => {
    m.busy.mockRejectedValue(new Error('down'))
    await expect(getBusyIntervals('2099-03-01', 'Europe/Madrid')).resolves.toStrictEqual([])
  })

  it('filterSlotsByBusy returns the input untouched when nothing is busy', () => {
    const slots = ['09:00']
    expect(filterSlotsByBusy(slots, '2099-03-01', [])).toBe(slots)
  })
})

describe('bookings config guard', () => {
  it('answers 500 CONFIG_ERROR with the exact message and returns null', () => {
    m.loadConfig.mockImplementation(() => {
      throw new Error('bad yaml')
    })
    const res = makeRes()
    expect(loadConfigOrError(res)).toBeNull()
    expect(res.status).toHaveBeenCalledWith(500)
    expect(res.json).toHaveBeenCalledWith({
      error: { code: 'CONFIG_ERROR', message: 'Availability is temporarily unavailable' },
    })
    expect(errors).toHaveBeenCalledWith('[bookings-config] config load failed: bad yaml')
  })
})

describe('Pricing section variants', () => {
  it('marks the diagnostic cell featured/primary and the implementation cell plain/secondary', () => {
    const { container } = render(createElement(I18nProvider, null, createElement(Pricing)))
    const cells = container.querySelectorAll('.pricing-block .pricing-cell')
    expect(cells).toHaveLength(2)
    expect(cells[0].className).toBe('pricing-cell pricing-cell--featured')
    expect(cells[1].className).toBe('pricing-cell')
    expect(cells[0].querySelector('a.pricing__cta')?.className).toBe(
      'pricing__cta pricing__cta--primary'
    )
    expect(cells[1].querySelector('a.pricing__cta')?.className).toBe(
      'pricing__cta pricing__cta--secondary'
    )
  })
})
