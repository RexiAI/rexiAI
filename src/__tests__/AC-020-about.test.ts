// AC-020 Task 6 — about: filled bio from verified facts, no photo (20-acceptance/AC-020-06-about.md).
// Migrated to Spec 024 senior B2B positioning while preserving AC-020-16..18.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { fold, renderLanding, section } from './landing-harness'

const INVENTED_CREDIBILITY = [
  'testimonio',
  'testimonial',
  'logo',
  'logotipo',
  'caso de éxito',
  'case study',
]

function about(container: HTMLElement): HTMLElement {
  return section(container, 'about')
}

function aboutText(container: HTMLElement): { location: string; bio: string; rawBio: string } {
  const block = about(container)
  const bio = (block.querySelector('.about__bio') as HTMLElement).textContent ?? ''
  return {
    location: fold((block.querySelector('.about__location') as HTMLElement).textContent ?? ''),
    bio: fold(bio),
    rawBio: bio,
  }
}

function expectAllowedFacts(bio: string, rawBio: string, facts: string[]): void {
  expect(rawBio).toContain('Valladolid')
  expect(bio.length).toBeGreaterThan(0)
  for (const fact of facts) expect(bio).toContain(fact)
  for (const word of INVENTED_CREDIBILITY) expect(bio).not.toContain(fold(word))
  expect(bio).not.toContain(fold('Inglés Ejecutivo'))
  expect(bio).not.toContain('miami')
  expect(bio).not.toContain('padel')
}

describe('AC-020 about', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-020-16: About states Spain remote/on-site delivery and no Miami', async () => {
    const enPage = await renderLanding({ locale: 'en' })
    const enLoc = aboutText(enPage.container).location
    expect(enLoc).toContain('spain')
    expect(enLoc).not.toContain('miami')
    expect(fold(en.about.location)).toContain('spain')

    localStorage.setItem('rexi-locale', 'es')
    const esPage = await renderLanding()
    const esLoc = aboutText(esPage.container).location
    expect(esLoc).toContain('espana')
    expect(esLoc).not.toContain('miami')
    expect(fold(es.about.location)).toContain('espana')
  })

  it('AC-020-17: the bio is filled from verified B2B engineering facts only', async () => {
    const enPage = await renderLanding({ locale: 'en' })
    const enAbout = aboutText(enPage.container)
    expectAllowedFacts(enAbout.bio, enAbout.rawBio, [
      'rexi',
      'verisure',
      'santander',
      'bme',
      'cissp',
    ])

    localStorage.setItem('rexi-locale', 'es')
    const esPage = await renderLanding()
    const esAbout = aboutText(esPage.container)
    expectAllowedFacts(esAbout.bio, esAbout.rawBio, [
      'rexi',
      'verisure',
      'santander',
      'bme',
      'cissp',
    ])
  })

  it('AC-020-18: no founder photo', async () => {
    for (const locale of ['en', 'es'] as const) {
      if (locale === 'es') localStorage.setItem('rexi-locale', 'es')
      const { container } = await renderLanding({ locale })
      const block = about(container)
      expect(block.querySelector('img')).toBeNull()
      expect(block.querySelector('picture')).toBeNull()
      expect(block.querySelector('[class*="photo"]')).toBeNull()
      expect(block.querySelector('[class*="avatar"]')).toBeNull()
    }
  })
})
