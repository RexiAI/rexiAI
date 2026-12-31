// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import * as fc from 'fast-check'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { buildCalendarConfig } from '../funnel/calendarEmbed'
import { CALENDAR_EMBED_URL, resolveCalendarEmbedUrl } from '../funnel/config'
import { initResultadoPage } from '../funnel/resultadoPage'
import { saveFunnelResult, type FunnelStoredResult } from '../funnel/storage'

const RESULTADO_HTML = readFileSync(resolve(process.cwd(), 'resultado.html'), 'utf8')

function makeQualifiedResult(overrides: Partial<FunnelStoredResult> = {}): FunnelStoredResult {
  return {
    name: 'Ana',
    email: 'ana@acme.mx',
    phone: '+52 5512345678',
    company: 'Acme MX',
    country: 'MX',
    score: 88,
    encaja: true,
    conFecha: true,
    hasDisqualifier: false,
    redFlags: 0,
    orangeFlags: 0,
    fbp: '',
    fbc: '',
    fbclid: '',
    answers: {
      entorno: 'm365',
      ia_confidencial: 'sin_controles',
      normativa_brechas: 'exigencia_normativa',
      empleados: '50_150',
      urgencia: 'cuanto-antes',
    },
    ...overrides,
  }
}

function mountResultadoDom(): void {
  const match = RESULTADO_HTML.match(/<body[^>]*>([\s\S]*)<\/body>/i)
  document.body.innerHTML = match ? match[1]! : RESULTADO_HTML
}

async function flushMicrotasks(): Promise<void> {
  await new Promise((r) => setTimeout(r, 0))
  await new Promise((r) => setTimeout(r, 0))
}

beforeEach(() => {
  localStorage.clear()
  mountResultadoDom()
  Object.defineProperty(window, 'location', {
    configurable: true,
    value: new URL('https://www.rexi-ai.com/resultado'),
  })
})

afterEach(() => {
  vi.restoreAllMocks()
  delete (globalThis as unknown as { Cal?: unknown }).Cal
  document.body.innerHTML = ''
})

describe('AC-039-04: Dynamic Cal.com URL geo-routing on /resultado', () => {
  it('AC-039-15 — resolveCalendarEmbedUrl resolves any configured country from calendarUrlsByCountry', () => {
    const calendarUrlsByCountry = {
      ES: 'https://cal.com/owner/30min',
      MX: 'https://cal.com/partner-mx/30min',
      US: 'https://cal.com/partner-us/30min',
      CO: 'https://cal.com/partner-co/30min',
    }
    const defaultUrl = 'https://cal.com/default/30min'

    expect(resolveCalendarEmbedUrl({ country: 'mx', calendarUrlsByCountry, defaultUrl })).toBe(
      'https://cal.com/partner-mx/30min',
    )
    expect(resolveCalendarEmbedUrl({ country: ' CO ', calendarUrlsByCountry, defaultUrl })).toBe(
      'https://cal.com/partner-co/30min',
    )
  })

  it('AC-039-16 — resolveCalendarEmbedUrl falls back to defaultUrl when country is not in the map', () => {
    const calendarUrlsByCountry = { ES: 'https://cal.com/owner/30min' }
    const defaultUrl = 'https://cal.com/default/30min'

    expect(resolveCalendarEmbedUrl({ country: 'FR', calendarUrlsByCountry, defaultUrl })).toBe(
      'https://cal.com/default/30min',
    )
    expect(resolveCalendarEmbedUrl({ country: '', calendarUrlsByCountry, defaultUrl })).toBe(
      'https://cal.com/default/30min',
    )
  })

  it('AC-039-17 — resolveCalendarEmbedUrl falls back to CALENDAR_EMBED_URL when map entry and defaultUrl are missing or unsafe', () => {
    expect(
      resolveCalendarEmbedUrl({
        country: 'MX',
        calendarUrlsByCountry: { MX: 'http://cal.com/insecure' },
        defaultUrl: 'javascript:alert(1)',
      }),
    ).toBe(CALENDAR_EMBED_URL)

    expect(
      resolveCalendarEmbedUrl({
        country: 'MX',
        calendarUrlsByCountry: {},
        defaultUrl: null,
      }),
    ).toBe(CALENDAR_EMBED_URL)
  })

  it('AC-039-18 — buildCalendarConfig builds both calLink and prefilled Plan B link from resolved URL', () => {
    const result = makeQualifiedResult()
    const config = buildCalendarConfig(result, 'https://cal.com/partner-mx/30min')

    expect(config.calLink).toBe('partner-mx/30min')
    expect(config.link.startsWith('https://cal.com/partner-mx/30min')).toBe(true)
    const params = new URL(config.link).searchParams
    expect(params.get('name')).toBe('Ana')
    expect(params.get('email')).toBe('ana@acme.mx')
    expect(params.get('attendeePhoneNumber')).toBe('+525512345678')
  })

  it('AC-039-19 — initResultadoPage prefers user-confirmed result.country over IP-detected /api/config country', async () => {
    const calCalls: unknown[][] = []
    const calMock = vi.fn((...args: unknown[]) => {
      calCalls.push(args)
    })
    ;(globalThis as unknown as { Cal?: unknown }).Cal = calMock

    saveFunnelResult(makeQualifiedResult({ country: 'MX' }))
    const configFetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        country: 'ES',
        calendarUrlDefault: 'https://cal.com/default/30min',
        calendarUrlsByCountry: {
          ES: 'https://cal.com/owner/30min',
          MX: 'https://cal.com/partner-mx/30min',
        },
      }),
    }) as unknown as typeof fetch

    initResultadoPage({ navigate: vi.fn(), configFetchImpl })
    await flushMicrotasks()

    const inlineCall = calCalls.find((c) => c[0] === 'inline')
    expect((inlineCall?.[1] as { calLink?: string })?.calLink).toBe('partner-mx/30min')

    // When result.country is absent, falls back to /api/config country
    calCalls.length = 0
    mountResultadoDom()
    const noCountry = makeQualifiedResult()
    delete (noCountry as { country?: string }).country
    saveFunnelResult(noCountry)

    initResultadoPage({ navigate: vi.fn(), configFetchImpl })
    await flushMicrotasks()

    const fallbackInline = calCalls.find((c) => c[0] === 'inline')
    expect((fallbackInline?.[1] as { calLink?: string })?.calLink).toBe('owner/30min')
  })

  it('property: resolveCalendarEmbedUrl always returns an https:// URL', () => {
    fc.assert(
      fc.property(
        fc.string(),
        fc.dictionary(fc.string(), fc.string()),
        fc.option(fc.string(), { nil: null }),
        (country, map, defaultUrl) => {
          const url = resolveCalendarEmbedUrl({
            country,
            calendarUrlsByCountry: map,
            defaultUrl,
          })
          expect(url.startsWith('https://')).toBe(true)
        },
      ),
      { numRuns: 50 },
    )
  })
})
