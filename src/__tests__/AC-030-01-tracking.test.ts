import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { clearCookieConsent, saveCookieConsent } from '../domain/cookieConsent'
import { loadMetaPixel, META_PIXEL_SCRIPT_URL } from '../domain/metaPixelLoader'
import {
  ATTRIB_STORAGE_KEY,
  captureAttribution,
  META_PIXEL_ID,
  readAttribution,
  readMetaCookies,
  trackInitiateCheckout,
  trackViewCalendar,
  type StorageLike,
} from '../domain/quizTracking'

function createMemoryStorage(): StorageLike {
  const map = new Map<string, string>()
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value)
    },
  }
}

describe('AC-030 Task 1 — Meta Pixel, attribution persistence & tracking helpers', () => {
  beforeEach(() => {
    localStorage.clear()
    document.head
      .querySelectorAll(`script[src="${META_PIXEL_SCRIPT_URL}"]`)
      .forEach((el) => el.remove())
    delete (window as Window & { fbq?: unknown; __rexiMetaPixelLoaded?: boolean }).fbq
    delete (window as Window & { __rexiMetaPixelLoaded?: boolean }).__rexiMetaPixelLoaded
  })

  afterEach(() => {
    clearCookieConsent()
    vi.restoreAllMocks()
  })

  it('AC-030-01: index.html never loads Meta Pixel unconditionally; loadMetaPixel initializes 1896251891405618 only after explicit consent', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8')
    expect(html).not.toContain('connect.facebook.net')
    expect(html).not.toContain('facebook.com/tr')

    expect(loadMetaPixel()).toBe(false)
    expect(document.head.querySelector(`script[src="${META_PIXEL_SCRIPT_URL}"]`)).toBeNull()

    saveCookieConsent('rejected')
    expect(loadMetaPixel()).toBe(false)
    expect(document.head.querySelector(`script[src="${META_PIXEL_SCRIPT_URL}"]`)).toBeNull()

    const fbq = vi.fn()
    ;(window as Window & { fbq?: unknown }).fbq = fbq
    saveCookieConsent('accepted')
    expect(loadMetaPixel()).toBe(true)
    expect(document.head.querySelector(`script[src="${META_PIXEL_SCRIPT_URL}"]`)).not.toBeNull()
    expect(fbq).toHaveBeenNthCalledWith(1, 'init', META_PIXEL_ID)
    expect(fbq).toHaveBeenNthCalledWith(2, 'track', 'PageView')
  })

  it('AC-030-02: captureAttribution extracts UTMs, fbclid, landing_url, and query_params into localStorage.diag_attrib', () => {
    const storage = createMemoryStorage()
    const search =
      '?utm_source=meta&utm_medium=cpc&utm_campaign=dlp_q1&utm_content=ad1&utm_term=m365&fbclid=abc123'
    const href = `https://www.rexi-ai.com/quiz${search}`

    const captured = captureAttribution({ href, search }, storage)

    expect(captured).toEqual({
      utm_source: 'meta',
      utm_medium: 'cpc',
      utm_campaign: 'dlp_q1',
      utm_content: 'ad1',
      utm_term: 'm365',
      fbclid: 'abc123',
      landing_url: href,
      query_params: search,
    })
    const stored = JSON.parse(storage.getItem(ATTRIB_STORAGE_KEY) ?? '{}')
    expect(stored).toEqual(captured)
  })

  it('AC-030-03: captureAttribution preserves existing attribution when navigating without query params', () => {
    const storage = createMemoryStorage()
    captureAttribution(
      {
        href: 'https://www.rexi-ai.com/quiz?utm_source=meta&fbclid=abc123',
        search: '?utm_source=meta&fbclid=abc123',
      },
      storage
    )

    const preserved = captureAttribution(
      { href: 'https://www.rexi-ai.com/resultado', search: '' },
      storage
    )

    expect(preserved.utm_source).toBe('meta')
    expect(preserved.fbclid).toBe('abc123')
    expect(readAttribution(storage).utm_source).toBe('meta')
    expect(readAttribution(storage).fbclid).toBe('abc123')
  })

  it('AC-030-04: readMetaCookies extracts _fbp and synthesizes _fbc from fbclid when cookie is absent', () => {
    const cookies = readMetaCookies('other=1; _fbp=fb.1.1700000000.999', 'click_xyz')
    expect(cookies.fbp).toBe('fb.1.1700000000.999')
    expect(cookies.fbc.endsWith('.click_xyz')).toBe(true)
    expect(cookies.fbc.startsWith('fb.1.')).toBe(true)
  })

  it('AC-030-05: front-end Meta events fire expected names and never fire CompleteRegistration or Schedule', () => {
    const fbq = vi.fn()
    trackInitiateCheckout(fbq)
    trackViewCalendar(fbq, 24000)

    expect(fbq).toHaveBeenNthCalledWith(1, 'track', 'InitiateCheckout', {
      content_name: 'Diagnostico RexiAI',
    })
    expect(fbq).toHaveBeenNthCalledWith(2, 'trackCustom', 'VeCalendario', {
      content_name: 'Diagnostico RexiAI',
      value: 24000,
      currency: 'EUR',
    })

    const source = readFileSync(resolve(process.cwd(), 'src/domain/quizTracking.ts'), 'utf8')
    expect(source).not.toContain('CompleteRegistration')
    expect(source).not.toContain("'Schedule'")
    expect(source).not.toContain('"Schedule"')
  })

  it('readAttribution returns safe empty defaults on corrupt JSON without throwing', () => {
    const storage = createMemoryStorage()
    storage.setItem(ATTRIB_STORAGE_KEY, '{broken-json')
    expect(readAttribution(storage)).toEqual({
      utm_source: '',
      utm_medium: '',
      utm_campaign: '',
      utm_content: '',
      utm_term: '',
      fbclid: '',
      landing_url: '',
      query_params: '',
    })
  })
})
