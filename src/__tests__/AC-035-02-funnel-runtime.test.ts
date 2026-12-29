import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { readCookieConsent, saveCookieConsent } from '../domain/cookieConsent'
import { META_PIXEL_ID } from '../domain/quizMetaEvents'
import { captureAttribution } from '../domain/quizTracking'
import { CONSENT_BANNER_ID, mountConsentBanner } from '../funnel/consentBanner'
import { evento } from '../funnel/events'
import { bootPixel, getMetaIds } from '../funnel/pixel'

import { clearCookie, resetFunnelGlobals, setWindowLocation } from './funnelTestKit'

function funnelFiles(dir = 'src/funnel'): string[] {
  return readdirSync(path.resolve(process.cwd(), dir)).flatMap((entry) => {
    const rel = path.join(dir, entry)
    return statSync(path.resolve(process.cwd(), rel)).isDirectory() ? funnelFiles(rel) : [rel]
  })
}

describe('AC-035 Task 2 — runtime compartido del embudo', () => {
  beforeEach(() => {
    resetFunnelGlobals()
    vi.unstubAllEnvs()
    setWindowLocation('https://www.rexi-ai.com/quiz')
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.restoreAllMocks()
    resetFunnelGlobals()
  })

  it('AC-035-04 — las URLs y constantes salen de la configuración del repo', async () => {
    vi.resetModules()
    vi.stubEnv('VITE_QUIZ_WEBHOOK_URL', '')
    vi.stubEnv('VITE_QUIZ_NOENCAJA_WEBHOOK_URL', '')
    vi.stubEnv('VITE_CALENDAR_EMBED_URL', '')
    const defaults = await import('../funnel/config')
    expect(defaults.WEBHOOK_URL).toBe('/api/quiz-submit')
    expect(defaults.WEBHOOK_URL_NOENCAJA).toBe('/api/quiz-noencaja')
    expect(defaults.CALENDAR_EMBED_URL).toBe('https://cal.com/daniel-bueno-pacheco/30min')
    expect(defaults.CORTE_ENCAJA).toBe(40)
    expect(defaults.TARIFA_HORA).toBe(50)
    expect(defaults.SEMANAS_ANIO).toBe(48)
    expect(defaults.HORAS_JORNADA).toBe(8)
    expect(defaults.COSTE_MINIMO).toBe(5000)
    expect(defaults.SINGLE_RED_FLAG_CAP).toBe(38)
    expect(defaults.MULTI_RED_FLAG_CAP).toBe(20)
    expect(defaults.ESPERA_INFORME_MS).toBe(4500)
    expect(defaults.ESPERA_CALENDARIO_MS).toBe(12000)
    expect(defaults.isLocalHost('localhost')).toBe(true)
    expect(defaults.isLocalHost('127.0.0.1')).toBe(true)
    expect(defaults.isLocalHost('www.rexi-ai.com')).toBe(false)

    vi.resetModules()
    vi.stubEnv('VITE_QUIZ_WEBHOOK_URL', 'https://hook.example/quiz')
    vi.stubEnv('VITE_QUIZ_NOENCAJA_WEBHOOK_URL', 'https://hook.example/noencaja')
    vi.stubEnv('VITE_CALENDAR_EMBED_URL', 'https://cal.com/otro/20min')
    const custom = await import('../funnel/config')
    expect(custom.WEBHOOK_URL).toBe('https://hook.example/quiz')
    expect(custom.WEBHOOK_URL_NOENCAJA).toBe('https://hook.example/noencaja')
    expect(custom.CALENDAR_EMBED_URL).toBe('https://cal.com/otro/20min')
    vi.unstubAllEnvs()
    vi.resetModules()
  })

  it('AC-035-05 — la atribución conserva la forma actual de diag_attrib', () => {
    setWindowLocation('https://www.rexi-ai.com/quiz?utm_source=meta&utm_campaign=enero&fbclid=abc')
    captureAttribution()
    const stored = JSON.parse(localStorage.getItem('diag_attrib') ?? '{}')
    expect(Object.keys(stored).sort()).toEqual([
      'fbclid',
      'landing_url',
      'query_params',
      'utm_campaign',
      'utm_content',
      'utm_medium',
      'utm_source',
      'utm_term',
    ])
    expect(stored.utm_source).toBe('meta')
    expect(stored.utm_campaign).toBe('enero')
    expect(stored.fbclid).toBe('abc')
    expect(stored.query_params).toBe('?utm_source=meta&utm_campaign=enero&fbclid=abc')
    expect(stored.landing_url).toContain('/quiz?utm_source=meta')

    setWindowLocation('https://www.rexi-ai.com/resultado')
    captureAttribution()
    const preserved = JSON.parse(localStorage.getItem('diag_attrib') ?? '{}')
    expect(preserved.landing_url).toBe(stored.landing_url)
    expect(preserved.query_params).toBe(stored.query_params)
    expect(preserved.utm_source).toBe('meta')
  })

  it('AC-035-06 — los identificadores de Meta se resuelven como hoy', () => {
    setWindowLocation('https://www.rexi-ai.com/quiz?fbclid=click-url')
    document.cookie = '_fbp=fb.1.999.123; path=/'
    const ids = getMetaIds()
    expect(ids.fbp).toBe('fb.1.999.123')
    expect(ids.fbclid).toBe('click-url')
    expect(ids.fbc).toMatch(/^fb\.1\.\d+\.click-url$/)

    clearCookie('_fbp')
    clearCookie('_fbc')
    document.cookie = '_fbc=fb.1.222.cookie-clid; path=/'
    const withCookie = getMetaIds()
    expect(withCookie.fbc).toBe('fb.1.222.cookie-clid')

    setWindowLocation('https://www.rexi-ai.com/quiz')
    const derived = getMetaIds()
    expect(derived.fbclid).toBe('cookie-clid')
    expect(derived.fbc).toBe('fb.1.222.cookie-clid')

    clearCookie('_fbc')
    localStorage.clear()
    const empty = getMetaIds()
    expect(empty.fbp).toBe('')
    expect(empty.fbc).toBe('')
    expect(empty.fbclid).toBe('')
  })

  it('AC-035-07 — sin consentimiento no se carga el píxel', () => {
    const fbq = vi.fn()
    ;(window as unknown as { fbq?: unknown }).fbq = fbq
    bootPixel()
    expect(fbq).not.toHaveBeenCalled()
    expect(document.querySelector('script[src*="connect.facebook.net"]')).toBeNull()

    mountConsentBanner()
    document.querySelector<HTMLButtonElement>('#funnel-consent button:last-child')?.click()
    expect(localStorage.getItem('rexi_cookie_consent')).toBe('accepted')
    expect(document.querySelector('script[src*="connect.facebook.net"]')).not.toBeNull()
    expect(fbq).toHaveBeenNthCalledWith(1, 'init', META_PIXEL_ID)
    expect(fbq).toHaveBeenNthCalledWith(2, 'track', 'PageView')

    bootPixel()
    expect(fbq).toHaveBeenCalledTimes(2)
  })

  it('AC-035-08 — en localhost el píxel es simulado', () => {
    setWindowLocation('http://localhost:5173/quiz')
    saveCookieConsent('accepted')
    bootPixel()
    expect(document.querySelector('script[src*="connect.facebook.net"]')).toBeNull()
    expect(typeof (window as unknown as { fbq?: unknown }).fbq).toBe('function')
    evento('QuizPregunta1', { pregunta: 'sector', numero: 1 })
    const eventos = (window as unknown as { __eventos?: unknown[] }).__eventos ?? []
    expect(eventos.length).toBeGreaterThan(0)
    expect(
      eventos.some(
        (entry) =>
          typeof entry === 'object' &&
          entry !== null &&
          (entry as { event?: string }).event === 'QuizPregunta1'
      )
    ).toBe(true)
  })

  it('AC-035-09 — cada evento cuenta una vez y nada de terceros', () => {
    saveCookieConsent('accepted')
    const fbq = vi.fn()
    ;(window as unknown as { fbq?: unknown }).fbq = fbq
    evento('VeAgenda')
    evento('VeAgenda')
    expect(fbq).toHaveBeenCalledTimes(1)
    expect(fbq).toHaveBeenCalledWith('trackCustom', 'VeAgenda')
    evento('InitiateCheckout', { content_name: 'Diagnostico' }, true)
    expect(fbq).toHaveBeenLastCalledWith('track', 'InitiateCheckout', {
      content_name: 'Diagnostico',
    })

    const sources = [
      ...funnelFiles().map((rel) => readFileSync(path.resolve(process.cwd(), rel), 'utf8')),
      readFileSync('quiz.html', 'utf8'),
      readFileSync('resultado.html', 'utf8'),
      readFileSync('gracias.html', 'utf8'),
    ]
    for (const source of sources) {
      expect(source).not.toMatch(/CompleteRegistration|\bLead\b|\bSchedule\b/)
    }
    for (const file of ['quiz.html', 'resultado.html', 'gracias.html']) {
      const html = readFileSync(file, 'utf8')
      expect(html, file).not.toContain('fonts.googleapis')
      expect(html, file).not.toContain('intl-tel-input')
      expect(html, file).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/i)
      expect(html, file).toMatch(
        /<script type="module" src="\/src\/funnel\/[a-zA-Z]+\.ts"><\/script>/
      )
      expect(html, file).not.toContain('captureAttribution(')
      expect(html, file).not.toContain('fbq(')
    }
  })

  it('AC-035-10 — el aviso de consentimiento usa la clave actual', () => {
    mountConsentBanner()
    const dialog = document.querySelector(`#${CONSENT_BANNER_ID}`)
    expect(dialog?.getAttribute('role')).toBe('dialog')
    const buttons = Array.from(
      document.querySelectorAll<HTMLButtonElement>('#funnel-consent button')
    )
    expect(buttons.map((button) => button.textContent)).toEqual(['Rechazar', 'Aceptar'])
    buttons[0].click()
    expect(readCookieConsent()).toBe('rejected')
    expect(document.querySelector(`#${CONSENT_BANNER_ID}`)).toBeNull()
    expect(document.querySelector('script[src*="connect.facebook.net"]')).toBeNull()

    document.body.innerHTML = ''
    saveCookieConsent('accepted')
    mountConsentBanner()
    expect(document.querySelector(`#${CONSENT_BANNER_ID}`)).toBeNull()
  })
})
