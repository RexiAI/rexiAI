// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { act, renderHook } from '@testing-library/react'
import * as fc from 'fast-check'
import { afterEach, describe, expect, it, vi } from 'vitest'

import configHandler from '../../api/config'

import { createMockRes } from './adminApiHarness'

const originalEnv = { ...process.env }

afterEach(() => {
  process.env = { ...originalEnv }
  vi.unstubAllGlobals()
  vi.resetModules()
})

describe('AC-039-02: Expose geo country and configurable calendar URL map in /api/config', () => {
  it('AC-039-05 — /api/config reads x-vercel-ip-country and parses CALENDAR_URLS_BY_COUNTRY + CALENDAR_URL_DEFAULT', async () => {
    process.env['BILLING_ENABLED'] = 'true'
    process.env['CALENDAR_URLS_BY_COUNTRY'] = JSON.stringify({
      es: 'https://cal.com/owner/30min',
      mx: 'https://cal.com/partner-mx/30min',
      US: 'https://cal.com/partner-us/30min',
    })
    process.env['CALENDAR_URL_DEFAULT'] = 'https://cal.com/default/30min'

    const { res, captured } = createMockRes()
    await configHandler(
      { method: 'GET', headers: { 'X-Vercel-IP-Country': ' mx ' }, query: {} },
      res,
    )

    expect(captured.status).toBe(200)
    expect(captured.body).toEqual({
      billingEnabled: true,
      country: 'MX',
      calendarUrlDefault: 'https://cal.com/default/30min',
      calendarUrlsByCountry: {
        ES: 'https://cal.com/owner/30min',
        MX: 'https://cal.com/partner-mx/30min',
        US: 'https://cal.com/partner-us/30min',
      },
    })
    expect(captured.headers['cache-control']).toBe('private, no-store')
    expect(captured.headers['vary']).toBe('x-vercel-ip-country')
  })

  it('AC-039-06 — /api/config falls back to ES when geo header is absent, blank, or invalid', async () => {
    for (const headers of [
      {},
      { 'x-vercel-ip-country': '   ' },
      { 'x-vercel-ip-country': 'SPAIN' },
      { 'x-vercel-ip-country': '12' },
    ]) {
      const { res, captured } = createMockRes()
      await configHandler({ method: 'GET', headers, query: {} }, res)
      expect(captured.status).toBe(200)
      expect((captured.body as { country: string }).country).toBe('ES')
    }
  })

  it('AC-039-07 — /api/config sanitizes malformed JSON, invalid keys, and non-HTTPS URLs', async () => {
    for (const rawMap of ['{not-json', '["https://cal.com/a"]', undefined]) {
      if (rawMap === undefined) {
        delete process.env['CALENDAR_URLS_BY_COUNTRY']
      } else {
        process.env['CALENDAR_URLS_BY_COUNTRY'] = rawMap
      }
      process.env['CALENDAR_URL_DEFAULT'] = 'http://cal.com/insecure'

      const { res, captured } = createMockRes()
      await configHandler({ method: 'GET', headers: {}, query: {} }, res)
      expect(captured.status).toBe(200)
      expect(captured.body).toMatchObject({
        calendarUrlsByCountry: {},
        calendarUrlDefault: null,
      })
    }

    process.env['CALENDAR_URL_DEFAULT'] = 'javascript:alert(1)'
    process.env['CALENDAR_URLS_BY_COUNTRY'] = JSON.stringify({
      MX: 'https://cal.com/ok/30min',
      INVALID: 'https://cal.com/bad-key',
      US: 'http://cal.com/insecure',
    })
    const { res, captured } = createMockRes()
    await configHandler({ method: 'GET', headers: {}, query: {} }, res)
    expect(captured.status).toBe(200)
    expect(captured.body).toMatchObject({
      calendarUrlDefault: null,
      calendarUrlsByCountry: { MX: 'https://cal.com/ok/30min' },
    })
  })

  it('AC-039-08 — /api/config rejects non-GET methods with 405', async () => {
    const { res, captured } = createMockRes()
    await configHandler({ method: 'POST', headers: {}, query: {} }, res)
    expect(captured.status).toBe(405)
  })

  it('AC-039-09 — useSiteConfig exposes country, calendarUrlDefault, and calendarUrlsByCountry with fail-safe fallback', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          billingEnabled: false,
          country: 'US',
          calendarUrlDefault: 'https://cal.com/default/30min',
          calendarUrlsByCountry: { US: 'https://cal.com/partner-us/30min' },
        }),
      }),
    )

    vi.resetModules()
    const { useSiteConfig } = await import('../hooks/useSiteConfig')
    const { result, unmount } = renderHook(() => useSiteConfig())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })

    expect(result.current).toEqual({
      billingEnabled: false,
      country: 'US',
      calendarUrlDefault: 'https://cal.com/default/30min',
      calendarUrlsByCountry: { US: 'https://cal.com/partner-us/30min' },
      ready: true,
    })
    unmount()

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')))
    vi.resetModules()
    const { useSiteConfig: useSiteConfigFail } = await import('../hooks/useSiteConfig')
    const failHook = renderHook(() => useSiteConfigFail())
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })

    expect(failHook.result.current).toEqual({
      billingEnabled: true,
      country: 'ES',
      calendarUrlDefault: null,
      calendarUrlsByCountry: {},
      ready: true,
    })
    failHook.unmount()
  })

  it('documents CALENDAR_URLS_BY_COUNTRY and CALENDAR_URL_DEFAULT in .env.example without VITE_ prefix', () => {
    const envExample = readFileSync(resolve(process.cwd(), '.env.example'), 'utf8')
    expect(envExample).toMatch(/^CALENDAR_URLS_BY_COUNTRY=/m)
    expect(envExample).toMatch(/^CALENDAR_URL_DEFAULT=/m)
    expect(envExample).not.toMatch(/^VITE_CALENDAR_URLS_BY_COUNTRY=/m)
    expect(envExample).not.toMatch(/^VITE_CALENDAR_URL_DEFAULT=/m)
  })

  it('property: /api/config always returns a 2-letter uppercase country and only https URLs', async () => {
    await fc.assert(
      fc.asyncProperty(fc.string(), fc.string(), async (rawCountry, rawMap) => {
        process.env['CALENDAR_URLS_BY_COUNTRY'] = rawMap
        const { res, captured } = createMockRes()
        await configHandler(
          { method: 'GET', headers: { 'x-vercel-ip-country': rawCountry }, query: {} },
          res,
        )
        const body = captured.body as {
          country: string
          calendarUrlsByCountry: Record<string, string>
        }
        expect(captured.status).toBe(200)
        expect(body.country).toMatch(/^[A-Z]{2}$/)
        for (const [k, v] of Object.entries(body.calendarUrlsByCountry)) {
          expect(k).toMatch(/^[A-Z]{2}$/)
          expect(v.startsWith('https://')).toBe(true)
        }
      }),
      { numRuns: 30 },
    )
  })
})
