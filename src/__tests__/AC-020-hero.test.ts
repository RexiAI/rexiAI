// AC-020 Task 1 — hero (20-acceptance/AC-020-01-hero.md).
// Migrated to Spec 024 B2B DLP & Secure Automation positioning while preserving AC-020-01..06.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { fold, renderLanding, section } from './landing-harness'

const BANNED_LABELS = ['negocios de barrio', 'pymes de barrio', 'miami', 'whatsapp', 'wa.me']

describe('AC-020 hero', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-020-01: the eyebrow is exact in both locales', async () => {
    const enPage = await renderLanding({ locale: 'en' })
    const enHero = section(enPage.container, 'hero')
    const eyebrow = enHero.querySelector('.hero-eyebrow') as HTMLElement
    expect(eyebrow.tagName).not.toBe('H1')
    expect(eyebrow.tagName).not.toBe('H2')
    expect(eyebrow.textContent).toBe(en.hero.eyebrow)

    localStorage.setItem('rexi-locale', 'es')
    const esPage = await renderLanding()
    expect(section(esPage.container, 'hero').querySelector('.hero-eyebrow')?.textContent).toBe(
      es.hero.eyebrow
    )
  })

  it('AC-020-02: the headline is exact in both locales', async () => {
    const enPage = await renderLanding({ locale: 'en' })
    expect(section(enPage.container, 'hero').querySelector('h1')?.textContent).toBe(
      en.hero.headline
    )

    localStorage.setItem('rexi-locale', 'es')
    const esPage = await renderLanding()
    expect(section(esPage.container, 'hero').querySelector('h1')?.textContent).toBe(
      es.hero.headline
    )
  })

  it('AC-020-03: the subtext contrasts theoretical PDF consultancies against M365 DLP and remediation', async () => {
    const enPage = await renderLanding({ locale: 'en' })
    const enSubtext = fold(
      section(enPage.container, 'hero').querySelector('.hero-subtext')?.textContent ?? ''
    )
    expect(enSubtext).toContain('microsoft 365')
    expect(enSubtext).toContain('dlp')
    expect(enSubtext).toContain('fixed scope, price, and schedule')

    localStorage.setItem('rexi-locale', 'es')
    const esPage = await renderLanding()
    const esSubtext = fold(
      section(esPage.container, 'hero').querySelector('.hero-subtext')?.textContent ?? ''
    )
    expect(esSubtext).toContain('microsoft 365')
    expect(esSubtext).toContain('dlp')
    expect(esSubtext).toContain('alcance, precio y calendario cerrados')
  })

  it('AC-020-04: the hero targets B2B SMEs in Spain with zero Salamanca or Miami', async () => {
    const enPage = await renderLanding({ locale: 'en' })
    const enHero = section(enPage.container, 'hero')
    expect(enHero.textContent).toContain('Spain')
    expect(enHero.textContent).not.toContain('Salamanca')
    expect(enHero.textContent).not.toContain('Miami')

    localStorage.setItem('rexi-locale', 'es')
    const esPage = await renderLanding()
    const esHero = section(esPage.container, 'hero')
    expect(esHero.textContent).toContain('España')
    expect(esHero.textContent).not.toContain('Salamanca')
    expect(esHero.textContent).not.toContain('Miami')
  })

  it('AC-020-05: the two B2B CTAs link to #booking and #services with zero WhatsApp', async () => {
    for (const locale of ['en', 'es'] as const) {
      if (locale === 'es') localStorage.setItem('rexi-locale', 'es')
      const { container } = await renderLanding({ locale })
      const hero = section(container, 'hero')

      const primary = hero.querySelector('a.hero-cta--primary') as HTMLAnchorElement
      expect(primary.getAttribute('href')).toBe('#booking')

      const secondary = hero.querySelector('a.hero-cta--secondary') as HTMLAnchorElement
      expect(secondary.getAttribute('href')).toBe('#services')
      expect(hero.querySelector('a[href^="mailto:"]')).toBeNull()
      expect(hero.querySelector('a[href*="wa.me"]')).toBeNull()
    }
  })

  it('AC-020-06: the hero is free of banned legacy copy', async () => {
    for (const locale of ['en', 'es'] as const) {
      if (locale === 'es') localStorage.setItem('rexi-locale', 'es')
      const { container } = await renderLanding({ locale })
      const hero = fold(section(container, 'hero').textContent ?? '')
      for (const banned of BANNED_LABELS) expect(hero).not.toContain(fold(banned))
      expect(hero).not.toContain(fold('Inglés Ejecutivo'))
      expect(hero).not.toContain('30 eur')
      expect(hero).not.toMatch(/\beur\b/)
      expect(hero).not.toContain('€')
      expect(hero).not.toContain('$')
    }
  })
})
