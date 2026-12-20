// AC-019 Task 2 — Hero rewrite (20-acceptance/AC-019-02-hero.md).
// Migrated to Spec 024 B2B DLP & Secure Automation positioning while preserving AC-019-04..06.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { renderLanding, section } from './landing-harness'

function hero(container: HTMLElement): HTMLElement {
  return section(container, 'hero')
}

function heroText(container: HTMLElement): { eyebrow: string; headline: string; subtext: string } {
  const heroSection = hero(container)
  return {
    eyebrow: (heroSection.querySelector('.hero-eyebrow') as HTMLElement).textContent ?? '',
    headline: (heroSection.querySelector('h1') as HTMLElement).textContent ?? '',
    subtext: (heroSection.querySelector('.hero-subtext') as HTMLElement).textContent ?? '',
  }
}

describe('AC-019 hero', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-019-04: the hero states the B2B offer in both locales', async () => {
    const enPage = await renderLanding({ locale: 'en' })
    expect(heroText(enPage.container)).toEqual({
      eyebrow: en.hero.eyebrow,
      headline: en.hero.headline,
      subtext: en.hero.subtext,
    })

    localStorage.setItem('rexi-locale', 'es')
    const esPage = await renderLanding()
    expect(heroText(esPage.container)).toEqual({
      eyebrow: es.hero.eyebrow,
      headline: es.hero.headline,
      subtext: es.hero.subtext,
    })
  })

  it('AC-019-05: both CTAs carry their labels and targets', async () => {
    const { container } = await renderLanding({ locale: 'en' })
    const section = hero(container)

    const primary = section.querySelector('a.hero-cta--primary') as HTMLAnchorElement
    expect(primary.getAttribute('href')).toBe('#booking')
    expect(primary.textContent).toBe(en.hero.ctaBooking)

    const secondary = section.querySelector('a.hero-cta--secondary') as HTMLAnchorElement
    expect(secondary.textContent).toBe(en.hero.ctaServices)
    expect(secondary.getAttribute('href')).toBe('#services')

    expect(section.querySelector('a[href^="mailto:"]')).toBeNull()
  })

  it('AC-019-05: the Spanish CTAs mirror the English ones', async () => {
    localStorage.setItem('rexi-locale', 'es')
    const { container } = await renderLanding()
    const section = hero(container)

    const primary = section.querySelector('a.hero-cta--primary') as HTMLAnchorElement
    expect(primary.getAttribute('href')).toBe('#booking')
    expect(primary.textContent).toBe(es.hero.ctaBooking)

    const secondary = section.querySelector('a.hero-cta--secondary') as HTMLAnchorElement
    expect(secondary.textContent).toBe(es.hero.ctaServices)
    expect(secondary.getAttribute('href')).toBe('#services')
  })

  it('AC-019-06: the hero stack is eyebrow, headline, subtext and the CTA pair', async () => {
    const { container } = await renderLanding({ locale: 'en' })
    const section = hero(container)

    expect(section.querySelector('.hero-cta-microcopy')).toBeNull()
    expect(section.lastElementChild?.className).toBe('hero-ctas')

    const textChildren = Array.from(section.children).map((child) => child.className)
    expect(textChildren).toEqual([
      'hero-eyebrow',
      'hero-title',
      'hero-subtext',
      'hero-proof',
      'hero-ctas',
    ])
    expect(section.querySelectorAll('.hero-ctas a')).toHaveLength(2)
  })
})
