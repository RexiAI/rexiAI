import * as fc from 'fast-check'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { applyQuizLocale, QUIZ_LOCALE_STORAGE_KEY, resolveQuizLocale } from '../funnel/quizLocale'
import { QUIZ_MESSAGES } from '../i18n/quizMessages'

import { resetFunnelGlobals, setWindowLocation } from './funnelTestKit'

describe('PROP-037 — Quiz locale resolver and URL preservation invariants', () => {
  beforeEach(() => {
    resetFunnelGlobals()
  })

  afterEach(() => {
    resetFunnelGlobals()
  })

  it('resolveQuizLocale always returns es or en for arbitrary query and storage values', () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 20 }), fc.string({ maxLength: 20 }), (urlLang, stored) => {
        localStorage.setItem(QUIZ_LOCALE_STORAGE_KEY, stored)
        const query = new URLSearchParams({ lang: urlLang }).toString()
        setWindowLocation(`https://www.rexi-ai.com/quiz?${query}`)
        const resolved = resolveQuizLocale()
        expect(resolved === 'es' || resolved === 'en').toBe(true)
        if (urlLang === 'es' || urlLang === 'en') {
          expect(resolved).toBe(urlLang)
        } else if (stored === 'es' || stored === 'en') {
          expect(resolved).toBe(stored)
        } else {
          expect(resolved).toBe('es')
        }
      }),
      { numRuns: 50 }
    )
  })

  it('applyQuizLocale preserves arbitrary UTM query params and hash while syncing lang', () => {
    const safeToken = fc.stringMatching(/^[a-zA-Z0-9_-]{1,12}$/)
    fc.assert(
      fc.property(
        fc.constantFrom<'es' | 'en'>('es', 'en'),
        safeToken,
        safeToken,
        (locale, utm, hash) => {
          setWindowLocation(`https://www.rexi-ai.com/quiz?utm_source=${utm}#${hash}`)
          applyQuizLocale(locale)
          const params = new URLSearchParams(window.location.search)
          expect(params.get('lang')).toBe(locale)
          expect(params.get('utm_source')).toBe(utm)
          expect(window.location.hash).toBe(`#${hash}`)
          expect(document.documentElement.lang).toBe(locale)
          expect(document.title).toBe(QUIZ_MESSAGES[locale].documentTitle)
          expect(resolveQuizLocale()).toBe(locale)
        }
      ),
      { numRuns: 30 }
    )
  })
})
