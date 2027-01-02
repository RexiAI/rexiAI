import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveCookieConsent } from '../domain/cookieConsent'
import { initThankYouPage } from '../funnel/thankYouPage'

import {
  fbqEvents,
  loadHtmlBody,
  resetFunnelGlobals,
  seedAppointment,
  seedFunnelResult,
  setWindowLocation,
} from './funnelTestKit'

function setupGracias(local = false): void {
  setWindowLocation(local ? 'http://localhost:5173/thank-you' : 'https://www.rexi-ai.com/thank-you')
  loadHtmlBody('thank-you.html')
  initThankYouPage()
}

describe('AC-035 Task 6 — página thank-you.html', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-28T10:00:00Z'))
    resetFunnelGlobals()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    resetFunnelGlobals()
  })

  it('AC-035-33 — solo pide contestar al WhatsApp', () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    saveCookieConsent('accepted')
    setupGracias()
    const text = (document.body.textContent ?? '').replace(/\s+/g, ' ')
    expect(text).toMatch(/WhatsApp/i)
    expect(text).toMatch(/respond/i)
    expect(document.querySelector('video')).toBeNull()
    expect(document.querySelector('form')).toBeNull()
    expect(document.querySelectorAll('input, textarea, select')).toHaveLength(0)
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('AC-035-34 — saludo con el nombre del quiz', () => {
    saveCookieConsent('accepted')
    seedFunnelResult({ name: 'Marta Ruiz' })
    setupGracias()
    expect(document.getElementById('gracias-title')?.textContent).toBe('Gracias por agendar, Marta')

    resetFunnelGlobals()
    saveCookieConsent('accepted')
    setupGracias()
    expect(document.getElementById('gracias-title')?.textContent).toBe('Gracias por agendar')

    resetFunnelGlobals()
    saveCookieConsent('accepted')
    seedFunnelResult({ name: '' })
    setupGracias()
    expect(document.getElementById('gracias-title')?.textContent).toBe('Gracias por agendar')
  })

  it('AC-035-35 — la cita reservada se muestra solo si es futura', () => {
    saveCookieConsent('accepted')
    const inicio = '2027-01-15T10:00:00Z'
    seedAppointment(inicio)
    setupGracias()
    const block = document.getElementById('gracias-cita')
    expect(block?.hidden).toBe(false)
    const expected = new Intl.DateTimeFormat('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(inicio))
    expect(document.getElementById('gracias-cita-texto')?.textContent).toBe(expected)

    for (const value of ['', 'no-es-fecha', '2020-01-01T10:00:00Z']) {
      resetFunnelGlobals()
      saveCookieConsent('accepted')
      if (value) {
        seedAppointment(value)
      }
      setupGracias()
      expect(document.getElementById('gracias-cita')?.hidden, value).toBe(true)
    }
  })

  it('AC-035-36 — evento y píxel', () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    saveCookieConsent('accepted')
    const fbq = vi.fn()
    ;(window as unknown as { fbq?: unknown }).fbq = fbq
    setupGracias()
    expect(fbqEvents(fbq).filter((call) => call[1] === 'VeGracias')).toHaveLength(1)
    expect(fbqEvents(fbq).filter((call) => call[1] === 'VeGracias')[0]?.[0]).toBe('trackCustom')
    expect(fetchSpy).not.toHaveBeenCalled()

    resetFunnelGlobals()
    const blockedFbq = vi.fn()
    ;(window as unknown as { fbq?: unknown }).fbq = blockedFbq
    setupGracias()
    expect(blockedFbq).not.toHaveBeenCalled()
    expect(document.querySelector('script[src*="connect.facebook.net"]')).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()

    resetFunnelGlobals()
    saveCookieConsent('accepted')
    setupGracias(true)
    expect(document.querySelector('script[src*="connect.facebook.net"]')).toBeNull()
    const eventos = (window as unknown as { __eventos?: unknown[] }).__eventos ?? []
    expect(
      eventos.some(
        (entry) =>
          typeof entry === 'object' &&
          entry !== null &&
          (entry as { event?: string }).event === 'VeGracias'
      )
    ).toBe(true)
    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
