// AC-020 Task 5 — pricing (20-acceptance/AC-020-05-pricing.md).
// Migrated to Spec 024 closed-scope B2B euro pricing while preserving AC-020-14..15.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { renderLanding, section } from './landing-harness'

const MILESTONE_ES = 'Pagas por hitos: solo pagas cada parte cuando la ves funcionando.'
const HOURLY_LADDER = '1h · 2h'

describe('AC-020 pricing', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-020-14: public pricing shows closed-scope B2B engagement formats with zero public prices in EN and ES', async () => {
    const enPage = await renderLanding({ locale: 'en' })
    const enPricing = section(enPage.container, 'pricing')
    expect(enPricing.textContent).toContain('Read-only · Closed scope')
    expect(enPricing.textContent).toContain('Production deployment · Closed scope')
    expect(enPricing.textContent).not.toMatch(/[€$]/)

    localStorage.setItem('rexi-locale', 'es')
    const esPage = await renderLanding()
    const esPricing = section(esPage.container, 'pricing')
    expect(esPricing.textContent).toContain('Solo lectura · Alcance cerrado')
    expect(esPricing.textContent).toContain('En producción · Alcance cerrado')
    expect(esPricing.textContent).not.toMatch(/[€$]/)
  })

  it('AC-020-15: no hourly/EUR/USD text and no milestone line', async () => {
    const dictionaries = JSON.stringify({ es, en })
    expect(dictionaries).not.toContain('30 EUR')
    expect(dictionaries).not.toMatch(/\bEUR\b/)
    expect(dictionaries).not.toContain('$')
    expect(dictionaries).not.toContain('por hora')
    expect(dictionaries).not.toContain('per hour')
    expect(dictionaries).not.toContain(MILESTONE_ES)

    for (const locale of ['en', 'es'] as const) {
      if (locale === 'es') localStorage.setItem('rexi-locale', 'es')
      const { container } = await renderLanding({ locale })
      const landingText = container.textContent ?? ''
      const landing = landingText.toLowerCase()

      expect(landingText).not.toContain('30 EUR')
      expect(landing).not.toMatch(/\beur\b/)
      expect(landingText).not.toContain('$')
      expect(landing).not.toContain('por hora')
      expect(landing).not.toContain('per hour')
      expect(landingText).not.toContain(HOURLY_LADDER)
      expect(landingText).not.toContain(MILESTONE_ES)
    }
  })
})
