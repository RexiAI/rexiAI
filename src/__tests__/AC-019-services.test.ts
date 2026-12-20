// AC-019 Task 4 — services section (20-acceptance/AC-019-04-services.md).
// Migrated to Spec 024 2 integrated B2B capabilities + 3 Before/After cases while preserving AC-019-09 and AC-019-10.
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { renderLanding, srcFiles } from './landing-harness'

const EN_TRADES = en.services.examples.map((e) => e.trade)
const ES_TRADES = es.services.examples.map((e) => e.trade)
const CAROUSEL_CLASS = ['carou', 'sel'].join('')

function services(container: HTMLElement): HTMLElement {
  const section = container.querySelector('#services')
  if (!section) throw new Error('#services did not render')
  return section as HTMLElement
}

function tradeNames(section: HTMLElement): string[] {
  return Array.from(section.querySelectorAll('.example-row__trade')).map(
    (el) => el.textContent ?? ''
  )
}

function setViewportWidth(px: number): void {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: px })
}

describe('AC-019 services', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    setViewportWidth(1024)
  })

  it('AC-019-09: the section carries two integrated B2B capabilities plus three Before/After cases', async () => {
    const { container } = await renderLanding({ billingEnabled: true, locale: 'en' })
    const section = services(container)

    expect(section.querySelector('h2')?.textContent).toBe(en.services.title)
    expect(section.querySelectorAll('.capability-card')).toHaveLength(2)
    expect(tradeNames(section)).toEqual(EN_TRADES)
    expect(section.querySelectorAll('.example-row')).toHaveLength(3)
    expect(section.querySelectorAll('article')).toHaveLength(2)
    expect(section.querySelectorAll('.service-card')).toHaveLength(0)
  })

  it('AC-019-09: the Spanish section carries the translated capabilities and examples', async () => {
    localStorage.setItem('rexi-locale', 'es')
    const { container } = await renderLanding({ billingEnabled: true })
    const section = services(container)

    expect(section.querySelector('h2')?.textContent).toBe(es.services.title)
    expect(section.querySelectorAll('.capability-card')).toHaveLength(2)
    expect(tradeNames(section)).toEqual(ES_TRADES)
  })

  it('AC-019-10: both capabilities and all three examples render at 375, 768 and 1440', async () => {
    for (const width of [375, 768, 1440]) {
      cleanup()
      setViewportWidth(width)
      const { container } = await renderLanding({ billingEnabled: false, locale: 'en' })
      const section = services(container)

      expect(section.querySelectorAll('.capability-card')).toHaveLength(2)
      expect(section.querySelectorAll('.example-row')).toHaveLength(3)
      expect(tradeNames(section)).toEqual(EN_TRADES)

      const horizontal = Array.from(section.querySelectorAll<HTMLElement>('[style]')).filter(
        (el) => el.style.overflowX === 'auto' || el.style.overflowX === 'scroll'
      )
      expect(horizontal).toEqual([])
    }
  })

  it('AC-019-10: no carousel machinery survives in the section or the dictionary', async () => {
    const { container } = await renderLanding({ billingEnabled: true })
    const section = services(container)

    expect(section.querySelectorAll('button')).toHaveLength(0)
    expect(section.querySelector(`[class*="${CAROUSEL_CLASS}"]`)).toBeNull()
    expect(section.querySelector('[aria-roledescription]')).toBeNull()

    for (const locale of [es, en]) {
      const keys = Object.keys(locale.services)
      for (const suffix of ['Prev', 'Next', 'Position', 'Role']) {
        expect(keys).not.toContain(['carousel', suffix].join(''))
      }
    }
  })

  it('AC-019-10: the carousel component and stylesheet are deleted', () => {
    const files = srcFiles()
    const rels = files.map((f) => f.rel)
    const bannedClass = ['services', CAROUSEL_CLASS].join('-')
    const component = ['Services', 'Carousel']
    expect(rels).not.toContain(`src/components/${component.join('')}.tsx`)
    expect(rels).not.toContain(`src/components/${component.join('')}.css`)
    expect(files.filter((f) => f.text.includes(bannedClass))).toEqual([])
  })
})
