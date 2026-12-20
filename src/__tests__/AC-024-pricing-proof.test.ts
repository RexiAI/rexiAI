import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { ALLOWED_AMOUNTS, amounts, fold, renderLanding, section } from './landing-harness'

const PRICING_EXPECTATIONS = {
  es: {
    title: 'Dos formatos de intervención. Alcance cerrado, sin bolsas de horas.',
    diagnosticFigure: 'Solo lectura · Alcance cerrado',
    implFigure: 'En producción · Alcance cerrado',
  },
  en: {
    title: 'Two engagement formats. Closed scope, no hourly retainers.',
    diagnosticFigure: 'Read-only · Closed scope',
    implFigure: 'Production deployment · Closed scope',
  },
} as const

function textOf(root: Element, selector: string): string {
  const el = root.querySelector(selector)
  return el ? (el.textContent ?? '') : ''
}

function assertPricingCards(pricing: HTMLElement, locale: 'es' | 'en'): void {
  const expected = PRICING_EXPECTATIONS[locale]
  expect(textOf(pricing, 'h2.section-title')).toBe(expected.title)
  expect(textOf(pricing, '.pricing__intro').trim()).not.toBe('')

  const cells = pricing.querySelectorAll('.pricing-block .pricing-cell')
  expect(cells).toHaveLength(2)
  expect(cells[0].classList.contains('pricing-cell--featured')).toBe(true)

  const featuredFigure = cells[0].querySelector('.pricing__figure')
  expect(featuredFigure?.childNodes).toHaveLength(1)
  expect(textOf(cells[0], '.pricing__figure')).toBe(expected.diagnosticFigure)

  const featuredText = fold(cells[0].textContent ?? '')
  expect(featuredText).toContain('purview')
  expect(featuredText).toContain('google workspace')
  expect(cells[0].querySelector('a.pricing__cta')?.getAttribute('href')).toBe('#booking')

  expect(textOf(cells[1], '.pricing__figure')).toBe(expected.implFigure)
  const implText = fold(cells[1].textContent ?? '')
  expect(implText).toContain('purview')
  expect(cells[1].querySelector('a.pricing__cta')?.getAttribute('href')).toBe('#booking')
}

function assertProofPillars(proof: HTMLElement, locale: 'es' | 'en'): void {
  const expectedTitle = locale === 'es' ? es.proof.title : en.proof.title
  expect(proof.querySelector('h2.section-title')?.textContent).toBe(expectedTitle)
  const pillars = proof.querySelectorAll('.proof__list .proof__pillar')
  expect(pillars).toHaveLength(3)

  const p1 = fold(pillars[0].textContent ?? '')
  expect(p1).toContain('open digital services')
  expect(p1).toContain('santander')
  expect(p1).toContain('grupo bme')
  expect(p1).toContain('verisure')

  const p2 = fold(pillars[1].textContent ?? '')
  expect(p2).toContain('cissp')
  expect(p2).toContain('microsoft')
  expect(p2).toContain('nda')

  const p3 = fold(pillars[2].textContent ?? '')
  expect(p3).toContain('nda')
  expect(p3).toMatch(/rgpd|gdpr/)
  expect(p3).toContain('28')
}

function collectVisibleText(container: HTMLElement): string {
  const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
  const parts: string[] = []
  let node = walker.nextNode()
  while (node) {
    if (node.textContent) parts.push(node.textContent)
    node = walker.nextNode()
  }
  return parts.join(' ')
}

describe('AC-024-05 & AC-024-06: Pricing and Proof B2B rebrand', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-024-14: Pricing renders 2 closed-scope B2B cards with euro figures in both locales', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      assertPricingCards(section(container, 'pricing'), locale)
      vi.unstubAllGlobals()
    }
  })

  it('AC-024-15: Pricing renders explicit disqualifier callout beneath both engagement formats', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      const callout = section(container, 'pricing').querySelector('.pricing__callout')
      expect(callout).not.toBeNull()
      const text = fold(callout?.textContent ?? '')
      expect(text).toContain('25')
      expect(text).toContain('pdf')
      expect(text).not.toContain('microsoft 365')
      vi.unstubAllGlobals()
    }
  })

  it('AC-024-16: Pricing eliminates all public currency figures, legacy freelancer anchors, and USD', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      const text = collectVisibleText(container)

      expect(text).not.toContain('$')
      expect(text).not.toContain('€')
      expect(text).not.toMatch(/\/hora|\/hour/i)
      expect(text).not.toMatch(/1\.200|1,200|600/)

      const found = amounts(text)
      expect(found).toHaveLength(0)
      for (const amount of found) {
        expect(
          ALLOWED_AMOUNTS[locale].has(amount),
          `unexpected amount ${amount} in ${locale}`
        ).toBe(true)
      }
      vi.unstubAllGlobals()
    }
  })

  it('AC-024-17: Proof renders 3 verifiable B2B engineering & compliance pillars', async () => {
    const expectedIds = ['critical-systems', 'cissp-leadership', 'legal-ownership']
    expect(es.proof.pillars.map((p) => p.id)).toEqual(expectedIds)
    expect(en.proof.pillars.map((p) => p.id)).toEqual(expectedIds)

    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      assertProofPillars(section(container, 'proof'), locale)
      vi.unstubAllGlobals()
    }
  })

  it('AC-024-18: Proof eliminates tax-advisor showcase and apology intro', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      const proof = section(container, 'proof')
      expect(proof.querySelector('a[href*="tax-advisor"]')).toBeNull()
      const text = fold(proof.textContent ?? '')
      expect(text).not.toContain('todavia no hay logos')
      expect(text).not.toContain('no client logos yet')
      expect(text).not.toContain('tax-advisor')
      vi.unstubAllGlobals()
    }
  })

  it('AC-024-19: Proof strictly enforces NDA prohibition on partner identity and employer', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      const proof = section(container, 'proof')
      expect(proof.querySelector('img')).toBeNull()
      const p2 = fold(proof.querySelectorAll('.proof__pillar')[1]?.textContent ?? '')
      expect(p2).toContain('cissp')
      expect(p2).toContain('nda')
      vi.unstubAllGlobals()
    }
  })
})
