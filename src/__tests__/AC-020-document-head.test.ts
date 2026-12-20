// AC-020 Task 4 — head metadata (20-acceptance/AC-020-04-document-head.md).
// Migrated to Spec 024 Spanish B2B DLP & Secure Automation (`es_ES` / `en_GB`) while preserving AC-020-12..13.
import { describe, expect, it } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { fold, repoFile } from './landing-harness'

const RETIRED_OFFER = [
  'herramientas internas',
  'internal tools',
  'productos saas',
  'websites and apps',
  'miami',
]

function head(): Document {
  return new DOMParser().parseFromString(repoFile('index.html'), 'text/html')
}

function meta(doc: Document, key: string, value: string): string | null {
  return doc.head.querySelector(`meta[${key}="${value}"]`)?.getAttribute('content') ?? null
}

describe('AC-020 document head', () => {
  it('AC-020-12: the head names the B2B DLP & Microsoft 365 positioning without legacy SMB/Miami terms', () => {
    const esHead = fold(`${es.head.title} ${es.head.description}`)
    const enHead = fold(`${en.head.title} ${en.head.description}`)

    for (const headText of [esHead, enHead]) {
      expect(headText).toContain('microsoft 365')
      expect(headText).toContain('dlp')
      expect(headText).toContain('cissp')
      expect(headText).not.toContain('salamanca')
      for (const banned of RETIRED_OFFER) {
        expect(headText).not.toContain(fold(banned))
      }
      expect(headText).not.toContain('negocios de barrio')
      expect(headText).not.toContain('pymes de barrio')
      expect(headText).not.toContain(fold('Inglés Ejecutivo'))
    }
  })

  it('AC-020-13: the static head stays in sync, Spanish-first, es_ES / en_GB locale codes', () => {
    const doc = head()
    const title = doc.querySelector('title')?.textContent
    const description = meta(doc, 'name', 'description')

    expect(title).toBe(es.head.title)
    expect(description).toBe(es.head.description)
    expect(meta(doc, 'property', 'og:title')).toBe(es.head.title)
    expect(meta(doc, 'property', 'og:description')).toBe(es.head.description)
    expect(meta(doc, 'name', 'twitter:title')).toBe(es.head.title)
    expect(meta(doc, 'name', 'twitter:description')).toBe(es.head.description)

    expect(doc.documentElement.getAttribute('lang')).toBe('es')
    expect(meta(doc, 'property', 'og:locale')).toBe('es_ES')
    expect(meta(doc, 'property', 'og:locale:alternate')).toBe('en_GB')
    expect(es.head.locale).toBe('es_ES')
    expect(es.head.alternate).toBe('en_GB')
    expect(en.head.locale).toBe('en_GB')
    expect(en.head.alternate).toBe('es_ES')
  })
})
