import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { renderLanding, repoFile, section } from './landing-harness'

const css = repoFile('src/App.css')
const tsx = ['Pricing', 'Faq', 'Footer'].map((f) => readFileSync(`src/components/${f}.tsx`, 'utf8'))

function ruleBody(selector: string): string {
  const m = css.match(new RegExp(`(?:^|\\n)${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`))
  return m?.[1] ?? ''
}

describe('AC-027-22 recommendations implemented in the UI', () => {
  it('R1: featured pricing card carries the recommended label in both locales', async () => {
    const { container } = await renderLanding({ locale: 'en' })
    const featured = section(container, 'pricing').querySelector('.pricing-cell--featured')
    expect(featured?.querySelector('.pricing__recommended')?.textContent).toBe(
      en.pricing.diagnostic.recommended
    )
    expect(es.pricing.diagnostic.recommended).toBe('Punto de partida recomendado')
    expect(section(container, 'pricing').querySelectorAll('.pricing__recommended')).toHaveLength(1)
  })

  it('R2: FAQ ends with exactly one booking link', async () => {
    const { container } = await renderLanding({ locale: 'en' })
    const links = section(container, 'faq').querySelectorAll('a')
    expect(links).toHaveLength(1)
    expect(links[0].getAttribute('href')).toBe('#booking')
    expect(links[0].textContent).toBe(en.faq.cta)
  })
})

describe('AC-027-23 design conformance', () => {
  it('AC-027-23 uses no inline style attributes in the changed components', () => {
    for (const src of tsx) expect(src).not.toMatch(/style=\{/)
  })

  it('R3: footer and FAQ links keep 44px touch targets', () => {
    expect(ruleBody('.footer__link')).toContain('min-height: 44px')
    expect(ruleBody('.faq__cta')).toContain('min-height: 44px')
  })

  it('new rules use design tokens, not raw colors', () => {
    expect(ruleBody('.pricing__recommended')).toContain('var(--color-accent)')
    expect(ruleBody('.pricing__recommended')).not.toMatch(/#[0-9a-f]{3,6}/i)
    expect(ruleBody('.faq__cta')).not.toMatch(/#[0-9a-f]{3,6}/i)
  })
})

describe('AC-027-24 locale parity and copy invariants', () => {
  it('AC-027-24 new keys exist, are non-empty, and have no dashes or currency figures', () => {
    for (const d of [en, es]) {
      for (const v of [d.pricing.diagnostic.recommended, d.faq.cta]) {
        expect(v.length).toBeGreaterThan(0)
        expect(v).not.toMatch(/[\u2013\u2014]/)
        expect(v).not.toMatch(/[€$£]|\d\s?(eur|usd)/i)
      }
    }
  })

  it('primary hero CTA still targets #booking', async () => {
    const { container } = await renderLanding({ locale: 'en' })
    expect(
      section(container, 'hero').querySelector('.hero-cta--primary')?.getAttribute('href')
    ).toBe('#booking')
  })
})
