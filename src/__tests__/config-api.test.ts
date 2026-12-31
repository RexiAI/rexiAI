import { afterEach, describe, expect, it } from 'vitest'

import configHandler from '../../api/config'
import { isBillingEnabled } from '../domain/billing'

import { createMockRes } from './adminApiHarness'

const originalEnv = { ...process.env }

afterEach(() => {
  process.env = { ...originalEnv }
})

describe('GET /api/config', () => {
  it('defaults to billing enabled when BILLING_ENABLED is unset', async () => {
    delete process.env['BILLING_ENABLED']
    const { res, captured } = createMockRes()
    await configHandler({ method: 'GET', headers: {}, query: {} } as never, res)
    expect(captured.status).toBe(200)
    expect(captured.body).toEqual({
      billingEnabled: true,
      country: 'ES',
      calendarUrlDefault: null,
      calendarUrlsByCountry: {},
    })
  })

  it('reports billing disabled only for the exact false value', async () => {
    process.env['BILLING_ENABLED'] = 'False'
    expect(isBillingEnabled()).toBe(false)
    const { res, captured } = createMockRes()
    await configHandler({ method: 'GET', headers: {}, query: {} } as never, res)
    expect(captured.body).toEqual({
      billingEnabled: false,
      country: 'ES',
      calendarUrlDefault: null,
      calendarUrlsByCountry: {},
    })

    process.env['BILLING_ENABLED'] = 'no'
    expect(isBillingEnabled()).toBe(true)
  })

  it('rejects non-GET methods with 405 METHOD_NOT_ALLOWED', async () => {
    const { res, captured } = createMockRes()
    await configHandler({ method: 'POST', headers: {}, query: {} } as never, res)
    expect(captured.status).toBe(405)
    expect(captured.body).toEqual({
      error: { code: 'METHOD_NOT_ALLOWED', message: expect.any(String) },
    })
  })
})
