import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { fold, renderLanding, repoFile, section } from './landing-harness'

function textOf(root: Element, selector: string): string {
  const el = root.querySelector(selector)
  return el ? (el.textContent ?? '') : ''
}

function attrOf(root: Element, selector: string, attr: string): string | null {
  const el = root.querySelector(selector)
  return el ? el.getAttribute(attr) : null
}

function assertHeroCtas(hero: HTMLElement, locale: 'es' | 'en'): void {
  expect(hero.querySelectorAll('.hero-ctas a')).toHaveLength(2)
  expect(attrOf(hero, '.hero-cta--primary', 'href')).toBe('#booking')
  expect(attrOf(hero, '.hero-cta--secondary', 'href')).toBe('#services')
  const dict = locale === 'es' ? es : en
  expect(textOf(hero, '.hero-cta--primary')).toBe(dict.hero.ctaBooking)
  expect(textOf(hero, '.hero-cta--secondary')).toBe(dict.hero.ctaServices)
  expect(fold(hero.innerHTML)).not.toContain('wa.me')
  expect(fold(hero.innerHTML)).not.toContain('whatsapp')
}

function assertCapabilityCards(services: HTMLElement, locale: 'es' | 'en'): void {
  const dict = locale === 'es' ? es : en
  expect(textOf(services, 'h2.section-title')).toBe(dict.services.title)
  expect(textOf(services, '.services__subtitle').trim()).not.toBe('')

  const cards = services.querySelectorAll('.capabilities-grid article.capability-card')
  expect(cards).toHaveLength(2)

  const firstText = fold(cards[0].textContent ?? '')
  expect(firstText).toContain('dlp')
  expect(firstText).toContain('microsoft 365')
  expect(firstText).toMatch(/calendario cerrado|fixed schedule/)
  expect(firstText).toContain('cissp')

  const secondText = fold(cards[1].textContent ?? '')
  expect(secondText).toContain('erp')
  expect(secondText).toContain('100')
}

function assertExampleRowStructure(row: Element, expectedLabels: [string, string]): void {
  const cells = row.querySelectorAll('.example-row__cell')
  expect(cells).toHaveLength(2)
  const labels = Array.from(cells).map(
    (cell) => cell.querySelector('.example-row__label')?.textContent
  )
  expect(labels).toEqual(expectedLabels)
  for (const cell of cells) {
    expect(cell.querySelector('.example-row__text')?.textContent?.trim()).not.toBe('')
  }
  expect(row.querySelector('.example-row__arrow')?.getAttribute('aria-hidden')).toBe('true')
}

describe('AC-024-03 & AC-024-04: Hero and Services B2B rebrand', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-024-08: Spanish Hero renders B2B DLP & Secure Automation positioning', async () => {
    const { container } = await renderLanding({ locale: 'es' })
    const hero = section(container, 'hero')

    expect(hero.querySelector('.hero-eyebrow')?.textContent).toBe(
      'Prevención de fuga de datos (DLP) y automatización segura · Pymes B2B en España'
    )
    const headings = container.querySelectorAll('h1')
    expect(headings).toHaveLength(1)
    expect(headings[0].textContent).toBe(
      'Cierra las fugas de datos de tu empresa sin depender de informes que nadie ejecuta.'
    )
    const subtext = fold(hero.querySelector('.hero-subtext')?.textContent ?? '')
    expect(subtext).toContain('microsoft 365')
    expect(subtext).toContain('dlp')
    expect(subtext).toContain('alcance, precio y calendario cerrados')
    const proof = fold(hero.querySelector('.hero-proof')?.textContent ?? '')
    expect(proof).toContain('santander')
    expect(proof).toContain('cissp')
  })

  it('AC-024-09: Hero renders exactly two CTAs (#booking primary and #services secondary) with zero WhatsApp', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      assertHeroCtas(section(container, 'hero'), locale)
      vi.unstubAllGlobals()
    }
  })

  it('AC-024-10: English Hero maintains full B2B positioning parity', async () => {
    const { container } = await renderLanding({ locale: 'en' })
    const hero = section(container, 'hero')
    const text = fold(hero.textContent ?? '')

    expect(text).toContain('microsoft 365')
    expect(text).toContain('dlp')
    expect(text).toContain('automation')
    expect(text).not.toContain('miami')
    expect(text).not.toContain('plumber')
    expect(text).not.toContain('blindamos')
  })

  it('AC-024-11: Services renders 2 integrated B2B capability blocks instead of a single SMB offer', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      assertCapabilityCards(section(container, 'services'), locale)
      vi.unstubAllGlobals()
    }
  })

  it('AC-024-12: Services renders exactly 3 B2B Before/After comparison cases', async () => {
    const expectedIds = ['dlp-control', 'technical-remediation', 'erp-operations']
    expect(es.services.examples.map((e) => e.id)).toEqual(expectedIds)
    expect(en.services.examples.map((e) => e.id)).toEqual(expectedIds)

    const { container } = await renderLanding({ locale: 'es' })
    const rows = section(container, 'services').querySelectorAll('ol.examples li.example-row')
    expect(rows).toHaveLength(3)

    const headings = Array.from(rows).map(
      (row) => row.querySelector('.example-row__trade')?.textContent
    )
    expect(headings).toEqual([
      'Control de datos (M365 / DLP)',
      'Remediación técnica',
      'Operación y ERP',
    ])
  })

  it('AC-024-13: Before/After cells preserve accessible grid/flex separation and aria-hidden arrows', async () => {
    const css = repoFile('src/App.css')
    expect(css).toMatch(/\.example-row__cell\s*\{[^}]*display:\s*(grid|flex)\b/)

    for (const locale of ['es', 'en'] as const) {
      localStorage.clear()
      const { container } = await renderLanding({ locale })
      const rows = section(container, 'services').querySelectorAll('.example-row')
      expect(rows).toHaveLength(3)
      const expectedLabels: [string, string] =
        locale === 'es' ? ['antes', 'después'] : ['before', 'after']
      for (const row of rows) {
        assertExampleRowStructure(row, expectedLabels)
      }
      vi.unstubAllGlobals()
    }
  })
})
