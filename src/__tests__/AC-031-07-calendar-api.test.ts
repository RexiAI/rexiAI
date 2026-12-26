import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { handleBookings } from '../../api/_lib/admin/bookings'
import { createSession } from '../domain/adminSession'

import { createMockRes, setAdminEnv, TEST_SESSION_SECRET } from './adminApiHarness'

const originalEnv = { ...process.env }
const API_KEY = 'caldiy_test_secret_key_123'

function cookieHeader(): Record<string, string> {
  const token = createSession('admin', TEST_SESSION_SECRET, Date.now())
  return { cookie: `admin_session=${token}` }
}

function upstreamBookings() {
  return {
    status: 'success',
    data: [
      {
        id: 2,
        title: 'Seguimiento',
        start: '2027-01-06T15:00:00.000Z',
        end: '2027-01-06T15:30:00.000Z',
        status: 'accepted',
        attendees: [{ name: 'Luis', email: 'luis@example.com' }],
      },
      {
        id: 1,
        title: 'Auditoría IA – Ana López',
        start: '2027-01-05T09:00:00.000Z',
        end: '2027-01-05T09:30:00.000Z',
        status: 'accepted',
        attendees: [{ name: 'Ana López', email: 'ana@example.com' }],
      },
    ],
  }
}

describe('AC-031 Task 7a — admin bookings proxy', () => {
  beforeEach(() => {
    setAdminEnv({ CALDIY_API_URL: 'https://caldiy.invalid', CALDIY_API_KEY: API_KEY })
  })

  afterEach(() => {
    process.env = { ...originalEnv }
    vi.restoreAllMocks()
  })

  it('AC-031-36: proxies bookings sorted by start and never leaks the API key', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => upstreamBookings(),
    })
    const { res, captured } = createMockRes()
    await handleBookings(
      {
        method: 'GET',
        headers: cookieHeader(),
        query: { from: '2027-01-04', to: '2027-01-10' },
      },
      res,
      { fetchImpl }
    )
    expect(captured.status).toBe(200)
    const items = captured.body as Array<{ id: string; start: string; attendeeName: string }>
    expect(items).toHaveLength(2)
    expect(items[0]?.start).toBe('2027-01-05T09:00:00.000Z')
    expect(items[1]?.start).toBe('2027-01-06T15:00:00.000Z')
    expect(items[0]).toMatchObject({
      id: '1',
      title: 'Auditoría IA – Ana López',
      attendeeName: 'Ana López',
      attendeeEmail: 'ana@example.com',
      status: 'accepted',
    })
    expect(JSON.stringify(captured.body)).not.toContain(API_KEY)

    const [url, init] = fetchImpl.mock.calls[0] as [string, RequestInit]
    expect(url).toContain('https://caldiy.invalid/v2/bookings?')
    expect(url).toContain('afterStart=2027-01-04T00%3A00%3A00.000Z')
    expect(init.headers).toMatchObject({ Authorization: `Bearer ${API_KEY}` })
  })

  it('AC-031-37: a range longer than 62 days is 400 INVALID_RANGE', async () => {
    const fetchImpl = vi.fn()
    const { res, captured } = createMockRes()
    await handleBookings(
      {
        method: 'GET',
        headers: cookieHeader(),
        query: { from: '2027-01-01', to: '2027-03-15' },
      },
      res,
      { fetchImpl }
    )
    expect(captured.status).toBe(400)
    expect(captured.body).toEqual({
      error: { code: 'INVALID_RANGE', message: expect.any(String) },
    })
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('AC-031-38: upstream failure is 502 without forwarding the upstream body', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: async () => 'internal detail',
    })
    const { res, captured } = createMockRes()
    await handleBookings(
      {
        method: 'GET',
        headers: cookieHeader(),
        query: { from: '2027-01-04', to: '2027-01-10' },
      },
      res,
      { fetchImpl }
    )
    expect(captured.status).toBe(502)
    expect(captured.body).toEqual({
      error: { code: 'CALENDAR_UPSTREAM_ERROR', message: expect.any(String) },
    })
    expect(JSON.stringify(captured.body)).not.toContain('internal detail')
  })

  it('AC-031-39: unauthenticated request is 401 and cal.diy is not called', async () => {
    const fetchImpl = vi.fn()
    const { res, captured } = createMockRes()
    await handleBookings(
      { method: 'GET', headers: {}, query: { from: '2027-01-04', to: '2027-01-10' } },
      res,
      { fetchImpl }
    )
    expect(captured.status).toBe(401)
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('timeout / network error is 502 CALENDAR_UPSTREAM_ERROR', async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new Error('timeout'))
    const { res, captured } = createMockRes()
    await handleBookings(
      {
        method: 'GET',
        headers: cookieHeader(),
        query: { from: '2027-01-04', to: '2027-01-10' },
      },
      res,
      { fetchImpl }
    )
    expect(captured.status).toBe(502)
    expect(captured.body).toEqual({
      error: { code: 'CALENDAR_UPSTREAM_ERROR', message: expect.any(String) },
    })
  })

  it('unconfigured CALDIY env is 503 ADMIN_CALENDAR_NOT_CONFIGURED', async () => {
    setAdminEnv({ CALDIY_API_KEY: undefined })
    const fetchImpl = vi.fn()
    const { res, captured } = createMockRes()
    await handleBookings(
      {
        method: 'GET',
        headers: cookieHeader(),
        query: { from: '2027-01-04', to: '2027-01-10' },
      },
      res,
      { fetchImpl }
    )
    expect(captured.status).toBe(503)
    expect(captured.body).toEqual({
      error: { code: 'ADMIN_CALENDAR_NOT_CONFIGURED', message: expect.any(String) },
    })
    expect(fetchImpl).not.toHaveBeenCalled()
  })
})
