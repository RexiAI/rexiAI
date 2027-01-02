import { existsSync } from 'node:fs'
import path from 'node:path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveCookieConsent } from '../domain/cookieConsent'
import { firstName, levelLabel, PERSONA, RESULT_CONTENT } from '../funnel/resultContent'
import { initDisqualifiedForm } from '../funnel/resultDisqualified'
import { buildDiagnosticPoints } from '../funnel/resultInsights'
import { initResultPage } from '../funnel/resultPage'
import { renderPersonaAvatar } from '../funnel/resultPageView'
import { initThankYouPage } from '../funnel/thankYouPage'

import {
  fbqEvents,
  flushPromises,
  hiddenById,
  loadHtmlBody,
  mockCal,
  resetFunnelGlobals,
  seedAppointment,
  seedFunnelResult,
  setWindowLocation,
} from './funnelTestKit'

const ROOT = process.cwd()

function setupResult(overrides?: Parameters<typeof seedFunnelResult>[0]) {
  seedFunnelResult(overrides)
  setWindowLocation('https://www.rexi-ai.com/result')
  loadHtmlBody('result.html')
  const fbq = vi.fn()
  ;(window as unknown as { fbq?: unknown }).fbq = fbq
  const cal = mockCal()
  const configFetchImpl = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ country: 'ES', calendarUrlDefault: null, calendarUrlsByCountry: {} }),
  }) as unknown as typeof fetch
  initResultPage({ navigate: vi.fn(), configFetchImpl })
  return { fbq, cal }
}

function customEvents(fbq: ReturnType<typeof vi.fn>): string[] {
  return fbqEvents(fbq)
    .map((call) => call[1])
    .filter((name): name is string => typeof name === 'string' && name !== 'PageView')
}

describe('AC-040 Task 2 — Renamed src/funnel/ modules and English exported symbols', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-28T10:00:00Z'))
    resetFunnelGlobals()
    saveCookieConsent('accepted')
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    resetFunnelGlobals()
  })

  it('AC-040-06 — All 8 renamed English funnel files exist and legacy Spanish files are removed', () => {
    const englishFiles = [
      'src/funnel/resultContent.ts',
      'src/funnel/resultInsights.ts',
      'src/funnel/resultDisqualified.ts',
      'src/funnel/resultPage.ts',
      'src/funnel/resultPage.css',
      'src/funnel/resultPageView.ts',
      'src/funnel/thankYouPage.ts',
      'src/funnel/thankYouPage.css',
    ]
    const legacyFiles = [
      'src/funnel/resultadoContent.ts',
      'src/funnel/resultadoInsights.ts',
      'src/funnel/resultadoNoEncaja.ts',
      'src/funnel/resultadoPage.ts',
      'src/funnel/resultadoPage.css',
      'src/funnel/resultadoPageView.ts',
      'src/funnel/graciasPage.ts',
      'src/funnel/graciasPage.css',
    ]
    for (const rel of englishFiles) {
      expect(existsSync(path.resolve(ROOT, rel)), rel).toBe(true)
    }
    for (const rel of legacyFiles) {
      expect(existsSync(path.resolve(ROOT, rel)), rel).toBe(false)
    }
  })

  it('AC-040-07 — resultContent.ts exports RESULT_CONTENT, PERSONA, firstName, and levelLabel', () => {
    expect(RESULT_CONTENT.saludo('Ana')).toBe('Hola, Ana')
    expect(RESULT_CONTENT.saludo('')).toBe('Hola')
    expect(PERSONA.foto).toBe('/daniel-bueno.png')
    expect(firstName('  Ana López ')).toBe('Ana')
    expect(firstName('')).toBe('')
    expect(levelLabel('critico')).toBe('Exposición crítica')
    expect(levelLabel(undefined)).toBe('Fuera de alcance')
  })

  it('AC-040-08 — Renamed modules export English APIs and initialize result.html and thank-you.html', () => {
    expect(typeof initResultPage).toBe('function')
    expect(typeof initDisqualifiedForm).toBe('function')
    expect(typeof buildDiagnosticPoints).toBe('function')
    expect(typeof renderPersonaAvatar).toBe('function')
    expect(typeof initThankYouPage).toBe('function')

    setupResult()
    expect(hiddenById('qualified-screen')).toBe(false)

    resetFunnelGlobals()
    saveCookieConsent('accepted')
    seedFunnelResult({ name: 'Ana López' })
    seedAppointment('2027-01-15T10:00:00Z')
    setWindowLocation('https://www.rexi-ai.com/thank-you')
    loadHtmlBody('thank-you.html')
    initThankYouPage()
    expect(document.getElementById('gracias-title')?.textContent).toBe('Gracias por agendar, Ana')
    expect(hiddenById('gracias-cita')).toBe(false)
  })

  it('AC-040-09 — Meta Pixel events and Cal.com embed behavior remain unchanged after rename', async () => {
    const qualified = setupResult({ conFecha: true })
    await flushPromises()
    expect(customEvents(qualified.fbq)).toEqual(['VeAgenda', 'VeCalendario'])
    expect(qualified.cal.calls.some((call) => call[0] === 'inline')).toBe(true)

    resetFunnelGlobals()
    saveCookieConsent('accepted')
    const noDate = setupResult({ conFecha: false, prioridad: 'normal' })
    expect(customEvents(noDate.fbq)).toEqual(['VeAgenda', 'ResultadoSinFecha'])

    resetFunnelGlobals()
    saveCookieConsent('accepted')
    const disqualified = setupResult({
      encaja: false,
      conFecha: false,
      score: 35,
      nivel: 'no_encaja',
    })
    expect(customEvents(disqualified.fbq)).toEqual(['VeAgenda', 'ResultadoNoEncaja'])
    expect(disqualified.cal.calls.some((call) => call[0] === 'inline')).toBe(false)

    resetFunnelGlobals()
    saveCookieConsent('accepted')
    setWindowLocation('https://www.rexi-ai.com/thank-you')
    loadHtmlBody('thank-you.html')
    const tyFbq = vi.fn()
    ;(window as unknown as { fbq?: unknown }).fbq = tyFbq
    initThankYouPage()
    expect(customEvents(tyFbq)).toEqual(['VeGracias'])
  })
})
