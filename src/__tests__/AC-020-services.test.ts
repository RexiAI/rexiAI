// AC-020 Task 2 — services (20-acceptance/AC-020-02-services.md).
// Migrated to Spec 024 2 integrated B2B capabilities + 3 B2B Before/After cases while preserving AC-020-07..09.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { fold, renderLanding, section } from './landing-harness'

const CLIENT_CASE_WORDS = ['testimonio', 'testimonial', 'caso de éxito', 'case study']

function examplePairs(container: ParentNode): { before: string; after: string }[] {
  return Array.from(container.querySelectorAll('.example-row')).map((row) => ({
    before: (row.querySelector('.example-row__cell--before')?.textContent ?? '').trim(),
    after: (row.querySelector('.example-row__cell--after')?.textContent ?? '').trim(),
  }))
}

function trades(container: ParentNode): string[] {
  return Array.from(container.querySelectorAll('.example-row__trade')).map((el) =>
    fold(el.textContent ?? '')
  )
}

describe('AC-020 services', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-020-07: exactly two integrated B2B capability cards', async () => {
    for (const locale of ['en', 'es'] as const) {
      if (locale === 'es') localStorage.setItem('rexi-locale', 'es')
      const { container } = await renderLanding({ locale })
      const services = section(container, 'services')

      expect(services.querySelectorAll('.capability-card')).toHaveLength(2)
      expect(services.querySelectorAll('article')).toHaveLength(2)

      const text = fold(services.textContent ?? '')
      expect(text).not.toContain('websites and apps')
      expect(text).not.toContain('webs y aplicaciones')
    }
  })

  it('AC-020-08: three B2B before→after examples, not invented client cases', async () => {
    localStorage.setItem('rexi-locale', 'es')
    const { container } = await renderLanding()
    const services = section(container, 'services')
    const pairs = examplePairs(services)
    const rowTrades = trades(services)

    expect(pairs).toHaveLength(3)
    expect(rowTrades).toEqual([
      'control de datos (m365 / dlp)',
      'remediacion tecnica',
      'operacion y erp',
    ])

    const sectionText = fold(services.textContent ?? '')
    for (const word of CLIENT_CASE_WORDS) expect(sectionText).not.toContain(fold(word))
    expect(services.querySelector('img')).toBeNull()
    expect(services.querySelector('svg')).toBeNull()
  })

  it('AC-020-09: no legacy SMB trades or English-teaching brand in the section', async () => {
    for (const locale of ['en', 'es'] as const) {
      if (locale === 'es') localStorage.setItem('rexi-locale', 'es')
      const { container } = await renderLanding({ locale })
      const sectionText = fold(section(container, 'services').textContent ?? '')

      expect(sectionText).not.toContain('plomer')
      expect(sectionText).not.toContain('plumber')
      expect(sectionText).not.toContain('miami')
      expect(sectionText).not.toContain(fold('Inglés Ejecutivo'))
    }
  })
})
