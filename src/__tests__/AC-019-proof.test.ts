// AC-019 Task 5 — proof section (20-acceptance/AC-019-05-proof.md).
// Migrated to Spec 024 3 verifiable B2B authority pillars (strict NDA) while preserving AC-019-11 and AC-019-12.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { renderLanding } from './landing-harness'

const BANNED_WORDS = ['trusted', 'clients love', 'testimonial', '500+']

function proof(container: HTMLElement): HTMLElement {
  const section = container.querySelector('#proof')
  if (!section) throw new Error('#proof did not render')
  return section as HTMLElement
}

describe('AC-019 proof', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-019-11: the verifiable authority pillars render in English without hype or logos', async () => {
    const { container } = await renderLanding({ billingEnabled: true, locale: 'en' })
    const section = proof(container)

    expect(section.querySelector('h2')?.textContent).toBe(en.proof.title)
    expect(section.querySelector('img')).toBeNull()
    expect(section.querySelector('svg')).toBeNull()
    for (const word of BANNED_WORDS) {
      expect(section.textContent?.toLowerCase()).not.toContain(word)
    }
  })

  it('AC-019-11: the verifiable authority pillars render in Spanish', async () => {
    localStorage.setItem('rexi-locale', 'es')
    const { container } = await renderLanding({ billingEnabled: true })
    const section = proof(container)

    expect(section.querySelector('h2')?.textContent).toBe(es.proof.title)
    expect(section.querySelectorAll('.proof__pillar')).toHaveLength(3)
  })

  it('AC-019-12: the 3 authority pillars render in order with verifiable B2B facts', async () => {
    const { container } = await renderLanding({ billingEnabled: true, locale: 'en' })
    const pillars = Array.from(proof(container).querySelectorAll('.proof__pillar'))

    expect(pillars).toHaveLength(3)
    pillars.forEach((pillar, index) => {
      const expected = en.proof.pillars[index]
      expect(pillar.textContent).toContain(expected.title)
      expect(pillar.textContent).toContain(expected.body)
    })
    expect(proof(container).querySelector('a[href*="tax-advisor"]')).toBeNull()
  })

  it('AC-019-12: the Spanish pillars mirror the English pillar structure', async () => {
    localStorage.setItem('rexi-locale', 'es')
    const { container } = await renderLanding({ billingEnabled: true })
    const pillars = Array.from(proof(container).querySelectorAll('.proof__pillar'))

    expect(pillars).toHaveLength(3)
    pillars.forEach((pillar, index) => {
      const expected = es.proof.pillars[index]
      expect(pillar.textContent).toContain(expected.title)
      expect(pillar.textContent).toContain(expected.body)
    })
  })
})
