// AC-020 Task 7 — FAQ (20-acceptance/AC-020-07-faq.md).
// Migrated to Spec 024 5 B2B objections with native <details>/<summary> while preserving AC-020-19.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { ALLOWED_AMOUNTS, amounts, fold, renderLanding, section } from './landing-harness'

function pairs(container: ParentNode): { question: string; answer: string }[] {
  return Array.from(container.querySelectorAll('details.faq__item')).map((item) => ({
    question: item.querySelector('summary.faq__summary')?.textContent ?? '',
    answer: item.querySelector('.faq__answer')?.textContent ?? '',
  }))
}

describe('AC-020 FAQ', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('AC-020-19: exactly five B2B Q/A pairs in both locales', async () => {
    const enPage = await renderLanding({ locale: 'en' })
    const enPairs = pairs(section(enPage.container, 'faq'))
    expect(enPairs).toHaveLength(5)
    const enText = fold(enPairs.map((p) => `${p.question} ${p.answer}`).join(' '))
    expect(enText).toContain('cissp')
    expect(enText).toContain('microsoft 365')
    expect(enText).toContain('tenant')
    expect(enText).toContain('dlp')
    expect(enText).toContain('soc')

    localStorage.setItem('rexi-locale', 'es')
    const esPage = await renderLanding()
    const esPairs = pairs(section(esPage.container, 'faq'))
    expect(esPairs).toHaveLength(5)
    const esText = fold(esPairs.map((p) => `${p.question} ${p.answer}`).join(' '))
    expect(esText).toContain('cissp')
    expect(esText).toContain('microsoft 365')
    expect(esText).toContain('tenant')
    expect(esText).toContain('dlp')
    expect(esText).toContain('soc')

    for (const locale of [en, es]) {
      expect(locale.faq.items).toHaveLength(5)
    }
  })

  it('AC-020-19: no invented SLA, price, or metric in any answer', async () => {
    for (const locale of ['en', 'es'] as const) {
      if (locale === 'es') localStorage.setItem('rexi-locale', 'es')
      const { container } = await renderLanding({ locale })
      const faq = section(container, 'faq')
      const text = faq.textContent ?? ''

      expect(text).not.toContain('%')
      expect(text).not.toContain('99.9')
      for (const amount of amounts(text)) {
        expect(ALLOWED_AMOUNTS[locale].has(amount), `${amount} is not a public figure`).toBe(true)
      }
      expect(fold(text)).not.toMatch(/\b\d+x\b/)
      expect(faq.querySelectorAll('details.faq__item')).toHaveLength(5)
      expect(faq.querySelector('button')).toBeNull()
      for (const pair of pairs(faq)) expect(pair.answer.trim().length).toBeGreaterThan(0)
    }
  })
})
