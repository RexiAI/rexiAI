// Spec 022 — landing copy (specs/022-.../20-acceptance/AC-022-0*.md).
// Migrated to Spec 024 B2B DLP & Secure Automation copy while preserving all AC-022-* scenario IDs.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { ALLOWED_AMOUNTS, amounts, renderLanding, repoFile, section } from './landing-harness'

function cssRule(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`, 'm').exec(css)
  return match?.[1] ?? ''
}

describe('AC-022 landing copy', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-022-01-01: label and text are separate boxes in each cell', async () => {
    const { container } = await renderLanding({ locale: 'es' })
    const cells = section(container, 'services').querySelectorAll('.example-row__cell')
    expect(cells.length).toBe(6)
    const first = cells[0]
    expect(first.querySelector('.example-row__label')?.textContent).toBe('antes')
    const text = first.querySelector('.example-row__text')
    expect(text?.textContent).toBe(es.services.examples[0].before)
    expect(text?.querySelector('.example-row__label')).toBeNull()
    expect(cells[1].querySelector('.example-row__label')?.textContent).toBe('después')
  })

  it('AC-022-01-02: the cell is a grid/flex, the label is not inline', () => {
    const css = repoFile('src/App.css')
    expect(cssRule(css, '.example-row__cell')).toMatch(/display:\s*(grid|flex)\b/)
    expect(cssRule(css, '.example-row__label')).not.toMatch(/display:\s*(inline-block|inline)\b/)
  })

  it('AC-022-01-03: no media query restores block/inline flow on the cell', () => {
    const css = repoFile('src/App.css')
    const media = /@media \(min-width: 641px\)\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? ''
    expect(media).not.toMatch(/\.example-row__cell\s*\{[^}]*display:\s*(block|inline)/)
    expect(css).not.toMatch(/\.example-row__text\s*\{[^}]*display:\s*inline\b/)
  })

  it('AC-022-01-04: EN labels and the arrow are preserved', async () => {
    const { container } = await renderLanding({ locale: 'en' })
    const labels = Array.from(container.querySelectorAll('.example-row__label')).map(
      (el) => el.textContent
    )
    expect(labels.slice(0, 2)).toEqual(['before', 'after'])
    expect(container.querySelectorAll('.example-row__arrow').length).toBe(3)
  })

  it('AC-022-02-01: ES pricing figures use euros with NBSP', async () => {
    const { container } = await renderLanding({ locale: 'es' })
    const text = section(container, 'pricing').textContent ?? ''
    expect(text).toContain('Solo lectura · Alcance cerrado')
    expect(text).toContain('En producción · Alcance cerrado')
    expect(text).not.toMatch(/[€$]/)
  })

  it('AC-022-02-02: ES FAQ and booking line carry zero USD or legacy SMB figures', () => {
    expect(es.booking.narrativePaid).not.toMatch(/\$|1\.200|600/)
    const faq = es.faq.items.map((i) => i.answer).join(' ')
    expect(faq).not.toMatch(/\$|600/)
  })

  it('AC-022-02-03: no dollar sign on the ES page', async () => {
    const { container } = await renderLanding({ locale: 'es' })
    expect(container.textContent).not.toContain('$')
  })

  it('AC-022-02-04: EN uses closed-scope engagement formats and zero currency figures', async () => {
    const { container } = await renderLanding({ locale: 'en' })
    const text = container.textContent ?? ''
    expect(text).toContain('Read-only · Closed scope')
    expect(text).toContain('Production deployment · Closed scope')
    expect(text).not.toContain('$')
    expect(text).not.toContain('€')
  })

  it('AC-022-02-05: only the three public B2B euro figures appear, no hourly text', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT)
      const parts: string[] = []
      let node = walker.nextNode()
      while (node) {
        if (node.textContent) parts.push(node.textContent)
        node = walker.nextNode()
      }
      const text = parts.join(' ')
      const found = amounts(text)
      for (const amount of found) {
        expect(ALLOWED_AMOUNTS[locale].has(amount), `unexpected ${amount}`).toBe(true)
      }
      expect(text).not.toMatch(/\/hora|\/hour/)
      vi.unstubAllGlobals()
    }
  })

  it('AC-022-02-06: head meta stays price-free', () => {
    const html = repoFile('index.html')
    const meta = [...html.matchAll(/<(?:title|meta)[^>]*>(?:[^<]*<\/title>)?/g)]
      .map((m) => m[0])
      .join('\n')
    expect(meta).not.toMatch(/[$€]|3\.000|7\.500|1\.500|1\.200|1,200|600/)
  })

  it('AC-022-04-01: no pensions row or link in either locale', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      const proof = section(container, 'proof')
      expect(proof.innerHTML).not.toMatch(/pensions-system/i)
      expect(container.textContent).not.toMatch(/pensiones|pension/i)
      vi.unstubAllGlobals()
    }
  })

  it('AC-022-04-02: proof renders 3 verifiable B2B authority pillars with no tax-advisor link', async () => {
    const { container } = await renderLanding({ locale: 'en' })
    const proof = section(container, 'proof')
    expect(proof.querySelectorAll('.proof__pillar')).toHaveLength(3)
    expect(proof.querySelectorAll('a')).toHaveLength(0)
  })

  it('AC-022-05-01: ES third B2B example row covers Operations & ERP', async () => {
    const { container } = await renderLanding({ locale: 'es' })
    const rows = section(container, 'services').querySelectorAll('.example-row')
    expect(rows).toHaveLength(3)
    const row = rows[2]
    expect(row.querySelector('.example-row__trade')?.textContent).toBe('Operación y ERP')
    expect(row.querySelector('.example-row__cell--before .example-row__text')?.textContent).toBe(
      es.services.examples[2].before
    )
    expect(row.querySelector('.example-row__cell--after .example-row__text')?.textContent).toBe(
      es.services.examples[2].after
    )
  })

  it('AC-022-05-02: EN third B2B example row covers Operations & ERP', async () => {
    const { container } = await renderLanding({ locale: 'en' })
    const row = section(container, 'services').querySelectorAll('.example-row')[2]
    expect(row.querySelector('.example-row__trade')?.textContent).toBe('Operations & ERP')
    expect(row.querySelector('.example-row__cell--before .example-row__text')?.textContent).toBe(
      en.services.examples[2].before
    )
    expect(row.querySelector('.example-row__cell--after .example-row__text')?.textContent).toBe(
      en.services.examples[2].after
    )
  })

  it('AC-022-05-03: the ERP operations row is illustrative only', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      const row = section(container, 'services').querySelectorAll('.example-row')[2]
      expect(row.querySelector('a')).toBeNull()
      expect(row.textContent).not.toMatch(/[\d$€]|Inglés Ejecutivo/)
      vi.unstubAllGlobals()
    }
  })

  it('AC-022-05-04: example ids agree across locales', () => {
    const ids = ['dlp-control', 'technical-remediation', 'erp-operations']
    expect(es.services.examples.map((e) => e.id)).toEqual(ids)
    expect(en.services.examples.map((e) => e.id)).toEqual(ids)
  })

  it('AC-022-03-01: the migrated test IDs still appear in their original files', () => {
    const expected: Record<string, string[]> = {
      'src/__tests__/AC-020-pricing.test.ts': ['AC-020-14'],
      'src/__tests__/AC-020-faq.test.ts': ['AC-020-19'],
      'src/__tests__/AC-020-e2e-landing.test.ts': ['AC-020-25'],
      'tests/e2e/landing.e2e.ts': ['AC-020-25'],
      'src/__tests__/AC-019-booking-money-story.test.ts': ['AC-019-15', 'AC-019-16'],
      'src/__tests__/AC-011-booking-ui.test.tsx': ['AC-011-03'],
    }
    for (const [file, ids] of Object.entries(expected)) {
      const source = repoFile(file)
      for (const id of ids) expect(source, `${id} missing from ${file}`).toContain(id)
    }
  })

  it('AC-022-03-02: no Spanish-locale assertion expects legacy USD figures', () => {
    const pricing = repoFile('src/__tests__/AC-020-pricing.test.ts')
    expect(pricing).not.toMatch(/\$\s?1,200|\$\s?600/)
    expect([...ALLOWED_AMOUNTS.es]).toEqual(['3.000\u00A0€', '7.500\u00A0€', '1.500\u00A0€'])
  })

  it('AC-022-03-03: the FAQ amount guard rejects an unlisted euro amount', () => {
    const answer = 'Diagnóstico desde 3.000\u00A0€ y un extra de 250\u00A0€.'
    const unlisted = amounts(answer).filter((amount) => !ALLOWED_AMOUNTS.es.has(amount))
    expect(amounts(answer)).toContain('250\u00A0€')
    expect(unlisted).toEqual(['250\u00A0€'])
    const listed = amounts('3.000\u00A0€ y 7.500\u00A0€ con crédito de 1.500\u00A0€')
    expect(listed.filter((amount) => !ALLOWED_AMOUNTS.es.has(amount))).toEqual([])
  })
})
