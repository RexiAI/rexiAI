import fs from 'node:fs'
import path from 'node:path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { fold, renderLanding, repoFile, section, srcFiles } from './landing-harness'

const CREDENTIALS = ['Santander', 'BME', 'Verisure', 'CISSP', 'ex-']
const SELF_OPENERS = ['Especialistas en', 'Specialists in']
const FORBIDDEN_CHARS = /[—–€$]|\bEUR\b/
const FORBIDDEN_DURATIONS =
  /2 semanas|4-6 semanas|2 weeks|4-6 weeks|10 días laborables|10 business days/i
const FORBIDDEN_24H = /\b24\s*h\b|\b24\s*hours\b/i

function textOf(root: Element, selector: string): string {
  return root.querySelector(selector)?.textContent ?? ''
}

function cssRule(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`, 'm').exec(css)
  return match?.[1] ?? ''
}

function collectLeaves(value: unknown, prefix = ''): Array<{ path: string; text: string }> {
  if (typeof value === 'string') return [{ path: prefix, text: value }]
  if (Array.isArray(value)) {
    return value.flatMap((item, idx) => collectLeaves(item, `${prefix}[${idx}]`))
  }
  if (value !== null && typeof value === 'object') {
    return Object.entries(value).flatMap(([key, val]) =>
      collectLeaves(val, prefix ? `${prefix}.${key}` : key)
    )
  }
  return []
}

function assertNoCredentials(text: string): void {
  for (const token of CREDENTIALS) expect(text).not.toContain(token)
}

function assertCustomerHero(locale: 'es' | 'en'): void {
  const dict = locale === 'es' ? es : en
  const heroText = `${dict.hero.eyebrow} ${dict.hero.headline} ${dict.hero.subtext}`
  assertNoCredentials(heroText)
  for (const opener of SELF_OPENERS) expect(heroText).not.toContain(opener)
  expect(heroText).not.toMatch(FORBIDDEN_CHARS)
  expect(fold(heroText)).toContain('microsoft 365')
  expect(fold(heroText)).toContain('dlp')
  expect(fold(dict.hero.subtext)).toMatch(locale === 'es' ? /\btus\b/ : /\byour\b/)
  expect(dict.hero.subtext).toContain(
    locale === 'es' ? 'alcance, precio y calendario cerrados' : 'fixed scope, price, and schedule'
  )
}

function assertTokens(indexCss: string, appCss: string): void {
  for (const token of ['--color-accent: #0f3d5e', '--radius-md: 8px', '--color-ink-900']) {
    expect(indexCss).toContain(token)
  }
  expect(appCss).toMatch(/:focus-visible[\s\S]*?outline:\s*2px solid var\(--color-accent\)/)
  expect(appCss).toMatch(/@media\s*\(prefers-reduced-motion:\s*(no-preference|reduce)\)/)
}

function assertNoInlineStyles(): void {
  const components = srcFiles().filter(
    (file) => file.rel.startsWith('src/components/') && file.rel.endsWith('.tsx')
  )
  for (const file of components) {
    expect(file.text, `${file.rel} has inline style`).not.toContain('style={')
  }
}

function evidenceArtifact(rel: string): string {
  const live = path.join('specs/026-customer-centric-responsive-landing', rel)
  if (fs.existsSync(path.join(process.cwd(), live))) return repoFile(live)
  return repoFile('docs/changes/026-customer-centric-responsive-landing.md')
}

function assertDesignLaws(): void {
  const design = repoFile('specs/026-customer-centric-responsive-landing/15-design.md')
  for (const heading of ['## Design Read', '## Dial Values', '## Design Laws']) {
    expect(design).toContain(heading)
  }
  for (const law of [
    'Fitts',
    'Hick',
    'Miller',
    'Jakob',
    'Doherty',
    'Proximity',
    'Von Restorff',
    'Serial Position',
    'Peak-End',
    'Aesthetic-Usability',
  ]) {
    expect(design).toContain(law)
  }
  expect(design).toContain('Concrete consequence')
  expect(design).toContain('How a reviewer checks it')
}

describe('AC-026 customer-centric responsive landing', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-026-01: hero leads with the buyer problem and omits credentials', () => {
    assertCustomerHero('es')
    assertCustomerHero('en')
  })

  it('AC-026-02: credentials remain as supporting proof after the CTAs', async () => {
    const esPage = await renderLanding({ locale: 'es' })
    const esHero = section(esPage.container, 'hero')
    expect(Array.from(esHero.children).map((child) => child.className)).toEqual([
      'hero-eyebrow',
      'hero-title',
      'hero-subtext',
      'hero-ctas',
      'hero-proof',
    ])
    const proof = fold(textOf(esHero, '.hero-proof'))
    for (const token of ['santander', 'bme', 'verisure', 'cissp', 'nda', 'rgpd', '28']) {
      expect(proof).toContain(token)
    }

    localStorage.setItem('rexi-locale', 'en')
    const enPage = await renderLanding({ locale: 'en' })
    const enProof = fold(textOf(section(enPage.container, 'hero'), '.hero-proof'))
    for (const token of ['santander', 'bme', 'verisure', 'cissp', 'nda', 'gdpr', '28']) {
      expect(enProof).toContain(token)
    }
  })

  it('AC-026-03: hero keeps two CTAs with clear primary emphasis', async () => {
    for (const locale of ['es', 'en'] as const) {
      localStorage.setItem('rexi-locale', locale)
      const { container } = await renderLanding({ locale })
      const hero = section(container, 'hero')
      const links = hero.querySelectorAll('.hero-ctas a')
      expect(links).toHaveLength(2)
      expect(hero.querySelector('a.hero-cta--primary')?.getAttribute('href')).toBe('#booking')
      expect(hero.querySelector('a.hero-cta--secondary')?.getAttribute('href')).toBe('#services')
      expect(hero.querySelector('a[href^="mailto:"]')).toBeNull()
      expect(hero.querySelector('a[href*="wa.me"]')).toBeNull()
      vi.unstubAllGlobals()
    }
  })

  it('AC-026-04: services and pricing lead with the buyer situation', () => {
    for (const dict of [es, en]) {
      const services = `${dict.services.title} ${dict.services.subtitle}`
      const intro = dict.pricing.intro
      expect(services).toMatch(/tu|tus|your/i)
      expect(services).not.toMatch(/Especialistas en|Specialists in/)
      expect(intro).toContain('48')
      expect(intro).toMatch(/tu|tus|your/i)
      expect(intro).not.toMatch(/Especialistas en|Specialists in/)
      expect(dict.services.capabilities.map((c) => c.id)).toEqual(['dlp-m365', 'secure-automation'])
      expect(dict.services.examples.map((e) => e.id)).toEqual([
        'dlp-control',
        'technical-remediation',
        'erp-operations',
      ])
      const dlp = fold(JSON.stringify(dict.services.capabilities[0]))
      for (const term of ['microsoft 365', 'dlp', 'purview', 'cissp']) expect(dlp).toContain(term)
      const erp = fold(JSON.stringify(dict.services.capabilities[1]))
      expect(erp).toContain('erp')
      expect(erp).toContain('100')
    }
    expect(es.pricing.diagnostic.figure).toBe('Solo lectura · Alcance cerrado')
    expect(es.pricing.implementation.figure).toBe('En producción · Alcance cerrado')
    expect(en.pricing.diagnostic.figure).toBe('Read-only · Closed scope')
    expect(en.pricing.implementation.figure).toBe('Production deployment · Closed scope')
  })

  it('AC-026-05: proof, about, FAQ, contact, and booking preserve facts', () => {
    for (const dict of [es, en]) {
      expect(dict.proof.pillars.map((p) => p.id)).toEqual([
        'critical-systems',
        'cissp-leadership',
        'legal-ownership',
      ])
      const proof = fold(JSON.stringify(dict.proof))
      for (const term of ['santander', 'bme', 'verisure', 'cissp', 'nda', '28']) {
        expect(proof).toContain(term)
      }
      const bio = fold(dict.about.bio)
      for (const term of [
        'valladolid',
        'open digital services',
        'santander',
        'bme',
        'verisure',
        'cissp',
      ]) {
        expect(bio).toContain(term)
      }
      expect(dict.faq.items).toHaveLength(5)
      const faq = fold(JSON.stringify(dict.faq))
      for (const term of ['cissp', 'nda', '28', 'microsoft 365', 'tenant', 'dlp', 'soc', 'erp']) {
        expect(faq).toContain(term)
      }
      expect(dict.contact.email).toBe('info@rexi-ai.com')
      expect(dict.booking.title).toMatch(/30/)
      expect(JSON.stringify(dict.booking)).toMatch(/48/)
    }
    expect(es.contact.body).toContain('24 horas laborables')
    expect(en.contact.body).toContain('24 business hours')
  })

  it('AC-026-06: locale parity and forbidden-content invariants hold', () => {
    const esLeaves = collectLeaves(es)
    const enLeaves = collectLeaves(en)
    expect(esLeaves.map((l) => l.path)).toEqual(enLeaves.map((l) => l.path))
    for (const { path, text } of [...esLeaves, ...enLeaves]) {
      expect(text.trim(), `empty leaf at ${path}`).not.toBe('')
      expect(text, `forbidden chars at ${path}`).not.toMatch(FORBIDDEN_CHARS)
      expect(text, `forbidden duration at ${path}`).not.toMatch(FORBIDDEN_DURATIONS)
      expect(text, `forbidden 24h at ${path}`).not.toMatch(FORBIDDEN_24H)
    }
  })

  it('AC-026-07: head metadata is customer-centric and synchronized', () => {
    const doc = new DOMParser().parseFromString(repoFile('index.html'), 'text/html')
    const meta = (selector: string) => doc.querySelector(selector)?.getAttribute('content') ?? null
    for (const head of [es.head, en.head]) {
      const text = `${head.title} ${head.description}`
      expect(fold(text)).toContain('microsoft 365')
      expect(fold(text)).toContain('dlp')
      expect(fold(text)).toContain('cissp')
      expect(fold(head.description)).toMatch(
        /tu empresa|your company|datos no se escapen|data does not leak/
      )
    }
    expect(doc.querySelector('title')?.textContent).toBe(es.head.title)
    expect(meta('meta[name="description"]')).toBe(es.head.description)
    expect(meta('meta[property="og:title"]')).toBe(es.head.title)
    expect(meta('meta[property="og:description"]')).toBe(es.head.description)
    expect(meta('meta[name="twitter:title"]')).toBe(es.head.title)
    expect(meta('meta[name="twitter:description"]')).toBe(es.head.description)
    expect(doc.documentElement.getAttribute('lang')).toBe('es')
    expect(meta('meta[property="og:locale"]')).toBe('es_ES')
    expect(meta('meta[property="og:locale:alternate"]')).toBe('en_GB')
  })

  it('AC-026-08: hero typography is fluid with no fixed media jump', () => {
    const css = repoFile('src/App.css')
    const rule = cssRule(css, '.hero-title')
    expect(rule).toContain('font-size: clamp(')
    const media641 = /@media \(min-width: 641px\)\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? ''
    expect(media641).not.toContain('.hero-title')
  })

  it('AC-026-09: CTAs wrap and content is overflow-safe', () => {
    const css = repoFile('src/App.css')
    const indexCss = repoFile('src/index.css')
    for (const selector of [
      '.hero-cta--primary',
      '.hero-cta--secondary',
      '.pricing__cta',
      '.contact__cta',
    ]) {
      expect(cssRule(css, selector)).not.toContain('white-space: nowrap')
    }
    expect(cssRule(indexCss, 'img')).toContain('max-width: 100%')
    expect(`${css}\n${indexCss}`).toMatch(/overflow-wrap:\s*(break-word|anywhere)/)
  })

  it('AC-026-10: mobile touch targets are at least 44 px', () => {
    const css = repoFile('src/App.css')
    const mobile = css.slice(css.indexOf('@media (max-width: 640px)'))
    for (const selector of ['.nav-link', '.lang-btn', '.about__link', '.footer__link']) {
      expect(mobile).toContain(selector)
    }
    expect(mobile).toContain('min-height: 44px')
    expect(mobile).toContain('min-width: 44px')
  })

  it('AC-026-11: tokens, focus, reduced-motion, no inline styles, and design laws', () => {
    assertTokens(repoFile('src/index.css'), repoFile('src/App.css'))
    assertNoInlineStyles()
    assertDesignLaws()
  })

  it('AC-026-12: new AC-026 acceptance suite covers every scenario', () => {
    const source = repoFile('src/__tests__/AC-026-customer-centric-responsive-landing.test.ts')
    for (let i = 1; i <= 15; i += 1) {
      const id = `AC-026-${String(i).padStart(2, '0')}`
      expect(source, `${id} missing`).toContain(id)
    }
  })

  it('AC-026-13: legacy copy-pinning tests are migrated without losing IDs', () => {
    const files = [
      'src/__tests__/AC-019-hero.test.ts',
      'src/__tests__/AC-020-e2e-landing.test.ts',
      'src/__tests__/AC-022-landing-copy.test.ts',
      'src/__tests__/AC-024-hero-services.test.ts',
      'src/__tests__/AC-024-pricing-proof.test.ts',
      'src/__tests__/AC-025-remove-fixed-durations.test.ts',
      'tests/e2e/landing.e2e.ts',
    ]
    for (const file of files) {
      const source = repoFile(file)
      expect(source, `${file} id missing`).toMatch(/AC-0(19|20|22|24|25)-\d{2}/)
      expect(source, `${file} still pins old ES subtext`).not.toContain(
        'Especialistas en Microsoft 365 y Purview'
      )
      expect(source, `${file} still pins old EN subtext`).not.toContain(
        'Specialists in Microsoft 365 and Purview'
      )
    }
    expect(repoFile('src/__tests__/AC-020-e2e-landing.test.ts')).toContain('AC-020-24')
    expect(repoFile('src/__tests__/AC-024-hero-services.test.ts')).toContain('AC-024-08')
    expect(repoFile('src/__tests__/AC-025-remove-fixed-durations.test.ts')).toContain('AC-025-01')
  })

  it('AC-026-14: E2E script verifies responsive viewports', () => {
    const source = repoFile('tests/e2e/landing.e2e.ts')
    expect(source).toContain('AC-026-14')
    for (const width of [320, 375, 768, 1024, 1440]) {
      expect(source).toContain(String(width))
    }
    expect(source).toContain('document.documentElement.scrollWidth')
    expect(source).toContain('window.innerWidth')
    expect(source).toContain('44')
    expect(source).toContain(es.hero.headline)
    expect(source).toContain(en.hero.headline)
    expect(source).toContain(es.hero.eyebrow)
  })

  it('AC-026-15: pipeline evidence artifacts exist and are green', () => {
    const verification = evidenceArtifact('25-verification.md')
    for (const check of [
      'scenario traceability',
      'full test suite',
      'complexity gate',
      'design-principles gate',
      'scenario-to-behavior spot check',
    ]) {
      expect(verification).toContain(`## Evidence: ${check}`)
    }
    expect(verification).toContain('command:')
    expect(verification).toContain('exit:')
    expect(verification).toMatch(/at: \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z/)
    const report = evidenceArtifact('30-report.md')
    expect(report).toContain('PASS')
    const audit = evidenceArtifact('32-final-audit.md')
    for (const heading of ['## Incomplete', '## Assumed without checking', '## Not exercised']) {
      expect(audit).toContain(heading)
    }
  })
})
