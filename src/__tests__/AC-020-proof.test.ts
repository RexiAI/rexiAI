// AC-020 Task 3 — proof (20-acceptance/AC-020-03-proof.md).
// Migrated to Spec 024 3 verifiable authority pillars (strict NDA) while preserving AC-020-10..11.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fold, renderLanding, section } from './landing-harness'

const STANDARDS_REPO = 'github.com/RexiAI/my-engineering-standards'
const INVENTED_PROOF = ['500+', '10x', 'testimonio', 'testimonial', 'caso de éxito', 'case study']

describe('AC-020 proof', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-020-10: engineering-standards and tax-advisor repos removed', async () => {
    for (const locale of ['en', 'es'] as const) {
      if (locale === 'es') localStorage.setItem('rexi-locale', 'es')
      const { container } = await renderLanding({ locale })
      const proof = section(container, 'proof')
      const text = fold(proof.textContent ?? '')

      expect(text).not.toContain(fold('Inglés Ejecutivo'))
      expect(proof.textContent).not.toContain('my-engineering-standards')
      expect(proof.textContent).not.toContain('tax-advisor')
      const hrefs = Array.from(proof.querySelectorAll('a')).map((a) => a.getAttribute('href'))
      expect(hrefs).not.toContain(`https://${STANDARDS_REPO}`)
    }
  })

  it('AC-020-11: 3 verifiable authority pillars, no invented proof or fake logos', async () => {
    for (const locale of ['en', 'es'] as const) {
      if (locale === 'es') localStorage.setItem('rexi-locale', 'es')
      const { container } = await renderLanding({ locale })
      const proof = section(container, 'proof')

      expect(proof.querySelectorAll('.proof__pillar')).toHaveLength(3)
      const text = fold(proof.textContent ?? '')
      for (const word of INVENTED_PROOF) expect(text).not.toContain(fold(word))
      expect(proof.querySelector('img')).toBeNull()
      expect(proof.querySelector('svg')).toBeNull()
    }
  })
})
