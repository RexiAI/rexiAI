import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { parseNoEncajaSubmit } from '../../api/_lib/quiz/parseQuizSubmit'
import { saveCookieConsent } from '../domain/cookieConsent'
import { readAttribution } from '../domain/quizTracking'
import { buildNoEncajaPayload } from '../funnel/quizPayload'
import { initResultadoPage } from '../funnel/resultadoPage'

import {
  bodyText,
  clickById,
  fbqEvents,
  flushPromises,
  hiddenById,
  loadHtmlBody,
  mockCal,
  resetFunnelGlobals,
  seedFunnelResult,
  setFieldValue,
  setWindowLocation,
  textById,
  type CalMock,
} from './funnelTestKit'

interface ResultadoHarness {
  readonly navigate: ReturnType<typeof vi.fn>
  readonly fetchMock: ReturnType<typeof vi.fn>
  readonly fbq: ReturnType<typeof vi.fn>
  readonly cal: CalMock
}

function setupResultado(local = false): ResultadoHarness {
  setWindowLocation(local ? 'http://localhost:5173/resultado' : 'https://www.rexi-ai.com/resultado')
  loadHtmlBody('resultado.html')
  const navigate = vi.fn()
  const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 202 })
  const fbq = vi.fn()
  ;(window as unknown as { fbq?: unknown }).fbq = fbq
  const cal = mockCal()
  const configFetchImpl = vi.fn().mockResolvedValue({
    ok: true,
    status: 200,
    json: async () => ({ country: 'ES', calendarUrlDefault: null, calendarUrlsByCountry: {} }),
  }) as unknown as typeof fetch
  initResultadoPage({ navigate, fetchImpl: fetchMock as unknown as typeof fetch, configFetchImpl })
  return { navigate, fetchMock, fbq, cal }
}

function eventNames(fbq: ReturnType<typeof vi.fn>): string[] {
  return fbqEvents(fbq)
    .map((call) => call[1])
    .filter((name): name is string => typeof name === 'string' && name !== 'PageView')
}

function calInlineConfig(cal: CalMock): Record<string, unknown> | undefined {
  const inline = cal.calls.find((call) => call[0] === 'inline')
  return inline?.[1] as Record<string, unknown> | undefined
}

describe('AC-035 Task 5 — página resultado.html', () => {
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

  it('AC-035-25 — sin resultado no hay agenda', () => {
    const { navigate, fbq, cal } = setupResultado()
    expect(navigate).toHaveBeenCalledWith('/quiz')
    expect(hiddenById('resultado-app')).toBe(true)
    expect(bodyText()).toBe('')
    expect(fbq).not.toHaveBeenCalled()
    expect(cal.calls).toHaveLength(0)

    resetFunnelGlobals()
    saveCookieConsent('accepted')
    localStorage.setItem(
      'diag_result',
      JSON.stringify({ name: 'Marta', email: '', encaja: true, score: 94 })
    )
    const second = setupResultado()
    expect(second.navigate).toHaveBeenCalledWith('/quiz')
    expect(second.fbq).not.toHaveBeenCalled()
  })

  it('AC-035-26 — encaja: solo agenda, con la cifra y la persona', () => {
    seedFunnelResult()
    setupResultado()
    expect(hiddenById('qualified-screen')).toBe(false)
    expect(textById('resultado-saludo')).toContain('Marta')
    const figure = textById('resultado-figura')
    expect(figure).toContain('98/100')
    expect(figure).toContain('Exposición crítica')
    const body = bodyText()
    expect(body).toContain('Daniel Bueno')
    expect(body).toContain('Fundador e Ingeniero de Software · RexiAI')
    expect(body).toContain('30 min')
    expect(body).toContain('Videollamada')
    const avatarImg = document.querySelector('#persona-avatar img') as HTMLImageElement | null
    expect(avatarImg?.getAttribute('src')).toBe('/daniel-bueno.png')
    expect(avatarImg?.alt).toBe('Daniel Bueno')
    expect(document.querySelector('video')).toBeNull()
    expect(document.querySelector('table')).toBeNull()
    expect(body).not.toMatch(/precio/i)
    expect(body).not.toContain('Las 4 áreas')
  })

  it('AC-035-27 — el calendario va precargado con los datos del quiz', async () => {
    seedFunnelResult()
    const { cal } = setupResultado()
    await flushPromises()
    const inline = calInlineConfig(cal)
    expect(inline?.calLink).toBe('daniel-bueno-pacheco/30min')
    const config = inline?.config as Record<string, unknown>
    expect(config.name).toBe('Marta Ruiz')
    expect(config.email).toBe('marta@norte.es')
    expect(config.attendeePhoneNumber).toBe('+34611222333')
    expect(cal.calls.some((call) => call[0] === 'prefill')).toBe(false)
  })

  it('AC-035-28 — eventos de la rama encaja', () => {
    seedFunnelResult()
    const { fbq } = setupResultado()
    const names = eventNames(fbq)
    expect(names).toEqual(['VeAgenda', 'VeCalendario'])
    const calendarCall = fbqEvents(fbq).find((call) => call[1] === 'VeCalendario')
    expect(calendarCall?.[2]).toEqual({ content_name: 'Diagnostico' })

    resetFunnelGlobals()
    saveCookieConsent('accepted')
    seedFunnelResult({ conFecha: false, prioridad: 'normal' })
    const second = setupResultado()
    const secondNames = eventNames(second.fbq)
    expect(secondNames).toEqual(['VeAgenda', 'ResultadoSinFecha'])
    for (const name of new Set(secondNames)) {
      expect(secondNames.filter((item) => item === name)).toHaveLength(1)
    }
  })

  it('AC-035-29 — plan B si el calendario no carga', async () => {
    seedFunnelResult()
    const { cal, fbq } = setupResultado()
    await flushPromises()
    expect(document.getElementById('plan-b')?.hidden).toBe(true)
    vi.advanceTimersByTime(11999)
    expect(document.getElementById('plan-b')?.hidden).toBe(true)
    vi.advanceTimersByTime(1)
    const notice = document.getElementById('plan-b')
    expect(notice?.hidden).toBe(false)
    const link = document.getElementById('plan-b-link') as HTMLAnchorElement
    expect(link.href.startsWith('https://cal.com/daniel-bueno-pacheco/30min?')).toBe(true)
    const params = new URL(link.href).searchParams
    expect(params.get('name')).toBe('Marta Ruiz')
    expect(params.get('email')).toBe('marta@norte.es')
    expect(params.get('attendeePhoneNumber')).toBe('+34611222333')
    expect(fbqEvents(fbq).filter((call) => call[1] === 'AgendaPlanB')).toHaveLength(1)
    cal.dispatch('linkFailed')
    expect(fbqEvents(fbq).filter((call) => call[1] === 'AgendaPlanB')).toHaveLength(1)

    resetFunnelGlobals()
    saveCookieConsent('accepted')
    seedFunnelResult()
    const second = setupResultado()
    await flushPromises()
    second.cal.dispatch('linkFailed')
    expect(document.getElementById('plan-b')?.hidden).toBe(false)
    expect(fbqEvents(second.fbq).filter((call) => call[1] === 'AgendaPlanB')).toHaveLength(1)
  })

  it('AC-035-30 — reserva hecha: diag_cita y salto a /gracias', async () => {
    seedFunnelResult()
    const { cal, fbq, navigate } = setupResultado()
    await flushPromises()
    cal.dispatch('bookingSuccessfulV2', { startTime: '2027-01-15T10:00:00Z' })
    expect(JSON.parse(localStorage.getItem('diag_cita') ?? '{}')).toEqual({
      inicio: '2027-01-15T10:00:00Z',
    })
    expect(fbqEvents(fbq).filter((call) => call[1] === 'AgendaReservada')).toHaveLength(1)
    vi.advanceTimersByTime(599)
    expect(navigate).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(navigate).toHaveBeenCalledWith('/gracias')
  })

  it('AC-035-31 — no encaja: pantalla sin agenda y formulario al webhook actual', async () => {
    seedFunnelResult({
      encaja: false,
      conFecha: false,
      prioridad: 'normal',
      score: 38,
      nivel: 'no_encaja',
      answers: {
        entorno: 'm365',
        ia_confidencial: 'controlado',
        normativa_brechas: 'preventivo',
        empleados: '20_50',
        urgencia: 'mirando',
      },
    })
    const { fetchMock, fbq, cal } = setupResultado()
    expect(hiddenById('no-encaja-screen')).toBe(false)
    expect(hiddenById('qualified-screen')).toBe(true)
    expect(document.querySelector('#agenda iframe')).toBeNull()
    expect(cal.calls.some((call) => call[0] === 'inline')).toBe(false)
    const names = eventNames(fbq)
    expect(names).toContain('VeAgenda')
    expect(names).toContain('ResultadoNoEncaja')
    expect(names).not.toContain('VeCalendario')

    const button = document.getElementById('noencaja-submit') as HTMLButtonElement
    button.click()
    expect(fetchMock).not.toHaveBeenCalled()

    setFieldValue('noencaja-mensaje', 'Quiero revisar mi caso')
    button.click()
    await flushPromises()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0] as [
      string,
      { headers: Record<string, string>; body: string },
    ]
    expect(url).toBe('/api/quiz-noencaja')
    expect(init.headers['Content-Type']).toBe('application/json')
    expect(init.headers['Idempotency-Key']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    )
    const body = JSON.parse(init.body) as Record<string, unknown>
    expect(
      parseNoEncajaSubmit(
        buildNoEncajaPayload({
          nombre: 'Marta Ruiz',
          email: 'marta@norte.es',
          mensaje: 'Quiero revisar mi caso',
          score: 38,
          answers: {
            entorno: 'm365',
            ia_confidencial: 'controlado',
            normativa_brechas: 'preventivo',
            empleados: '20_50',
            urgencia: 'mirando',
          },
          attribution: readAttribution(),
          eventSourceUrl: window.location.href,
        })
      )
    ).not.toBeNull()
    expect(body.nombre).toBe('Marta Ruiz')
    expect(body.email).toBe('marta@norte.es')
    expect(body.mensaje).toBe('Quiero revisar mi caso')
    expect(body.utm_source).toBe(readAttribution().utm_source)
    expect(hiddenById('noencaja-confirmacion')).toBe(false)
    button.click()
    await flushPromises()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('AC-035-32 — en localhost el no-encaja no sale a la red', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => undefined)
    seedFunnelResult({
      encaja: false,
      conFecha: false,
      prioridad: 'normal',
      score: 38,
      nivel: 'no_encaja',
      answers: {
        entorno: 'm365',
        ia_confidencial: 'controlado',
        normativa_brechas: 'preventivo',
        empleados: '20_50',
        urgencia: 'mirando',
      },
    })
    const { fetchMock } = setupResultado(true)
    setFieldValue('noencaja-mensaje', 'Quiero revisar mi caso')
    clickById('noencaja-submit')
    await flushPromises()
    expect(fetchMock).not.toHaveBeenCalled()
    expect(document.querySelector('script[src*="connect.facebook.net"]')).toBeNull()
    expect(document.querySelector('script[src*="app.cal.com"]')).toBeNull()
    const payload = (window as unknown as { __payload?: Record<string, unknown> }).__payload
    expect(payload).toMatchObject({
      nombre: 'Marta Ruiz',
      email: 'marta@norte.es',
      mensaje: 'Quiero revisar mi caso',
      disqualify_reason: '',
      entorno_otro: '',
      utm_source: '',
      utm_campaign: '',
      event_source_url: window.location.href,
    })
    expect(consoleSpy).toHaveBeenCalledWith(JSON.stringify(payload))
  })
})
