import fs from 'node:fs'
import path from 'node:path'

import * as fc from 'fast-check'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveCookieConsent } from '../domain/cookieConsent'
import { PERSONA } from '../funnel/resultadoContent'
import { initResultadoPage } from '../funnel/resultadoPage'
import { renderPersonaAvatar } from '../funnel/resultadoPageView'

import {
  loadHtmlBody,
  mockCal,
  resetFunnelGlobals,
  seedFunnelResult,
  setWindowLocation,
} from './funnelTestKit'

function initQualifiedResultado(): void {
  setWindowLocation('https://www.rexi-ai.com/resultado')
  loadHtmlBody('resultado.html')
  ;(window as unknown as { fbq?: unknown }).fbq = vi.fn()
  mockCal()
  initResultadoPage({
    navigate: vi.fn(),
    fetchImpl: vi.fn().mockResolvedValue({ ok: true, status: 202 }) as unknown as typeof fetch,
  })
}

describe('AC-038-02: Install Daniel Bueno photo and render avatar with initials fallback', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    resetFunnelGlobals()
    saveCookieConsent('accepted')
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    resetFunnelGlobals()
  })

  it('AC-038-04 — Photo asset is installed in public/ and referenced in PERSONA.foto', () => {
    const photoPath = path.resolve(process.cwd(), 'public/daniel-bueno.png')
    expect(fs.existsSync(photoPath)).toBe(true)
    const stat = fs.statSync(photoPath)
    expect(stat.size).toBeGreaterThan(0)
    expect(PERSONA.foto).toBe('/daniel-bueno.png')
  })

  it('AC-038-05 — Qualified /resultado renders Daniel Bueno photo inside #persona-avatar', () => {
    seedFunnelResult()
    initQualifiedResultado()

    const container = document.getElementById('persona-avatar') as HTMLElement
    expect(container).not.toBeNull()
    expect(container.getAttribute('aria-hidden')).toBeNull()

    const img = container.querySelector('img') as HTMLImageElement
    expect(img).not.toBeNull()
    expect(img.getAttribute('src')).toBe('/daniel-bueno.png')
    expect(img.alt).toBe('Daniel Bueno')
    expect(img.className).toBe('funnel-persona__img')
    expect(img.width).toBe(82)
    expect(img.height).toBe(82)
    expect(img.decoding).toBe('async')
  })

  it('AC-038-06 — Empty or whitespace-only photo falls back to initials', () => {
    loadHtmlBody('resultado.html')
    const container = document.getElementById('persona-avatar')

    for (const emptyFoto of ['', '   ', '\t\n']) {
      renderPersonaAvatar(container, emptyFoto)
      expect(container?.querySelector('img')).toBeNull()
      expect(container?.textContent).toBe('DB')
      expect(container?.getAttribute('aria-hidden')).toBe('true')
    }
  })

  it('AC-038-07 — Runtime image load error falls back to initials', () => {
    seedFunnelResult()
    initQualifiedResultado()

    const container = document.getElementById('persona-avatar')
    const img = container?.querySelector('img')
    expect(img).not.toBeNull()

    img?.dispatchEvent(new Event('error'))

    expect(container?.querySelector('img')).toBeNull()
    expect(container?.textContent).toBe('DB')
    expect(container?.getAttribute('aria-hidden')).toBe('true')
  })

  it('renderPersonaAvatar handles null container without throwing', () => {
    expect(() => renderPersonaAvatar(null, '/daniel-bueno.png')).not.toThrow()
    expect(() => renderPersonaAvatar(null, '')).not.toThrow()
  })

  it('property: whitespace-only foto strings always render initials with aria-hidden="true"', () => {
    const container = document.createElement('div')
    fc.assert(
      fc.property(fc.stringMatching(/^[ \t\r\n]*$/), (whitespace) => {
        renderPersonaAvatar(container, whitespace)
        expect(container.querySelector('img')).toBeNull()
        expect(container.textContent).toBe('DB')
        expect(container.getAttribute('aria-hidden')).toBe('true')
      })
    )
  })
})
