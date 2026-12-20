// AC-019 Task 9 — document head metadata
// (20-acceptance/AC-019-09-document-head.md).
// Migrated to Spec 024 Spanish B2B DLP & Secure Automation metadata (`es_ES` / `en_GB`).
import { describe, expect, it } from 'vitest'

import { es } from '../i18n/dictionary'

import { repoFile } from './landing-harness'

function head(): Document {
  return new DOMParser().parseFromString(repoFile('index.html'), 'text/html')
}

function meta(doc: Document, key: string, value: string): string | null {
  return doc.head.querySelector(`meta[${key}="${value}"]`)?.getAttribute('content') ?? null
}

describe('AC-019 document head', () => {
  it('AC-019-19: language, title and description are exact', () => {
    const doc = head()
    expect(doc.documentElement.getAttribute('lang')).toBe('es')
    expect(doc.querySelector('title')?.textContent).toBe(es.head.title)
    expect(meta(doc, 'name', 'description')).toBe(es.head.description)
  })

  it('AC-019-19: the original head and body wiring is preserved', () => {
    const doc = head()
    expect(doc.querySelector('meta[charset]')).not.toBeNull()
    expect(doc.querySelector('link[rel="icon"]')).not.toBeNull()
    expect(doc.querySelector('meta[name="viewport"]')).not.toBeNull()
    expect(doc.querySelector('#root')).not.toBeNull()
    expect(doc.querySelector('script[src="/src/main.tsx"]')).not.toBeNull()

    expect(doc.querySelector('meta[name="robots"]')).toBeNull()
    expect(doc.querySelector('script[type="application/ld+json"]')).toBeNull()
    expect(doc.head.querySelectorAll('script')).toHaveLength(0)
  })

  it('AC-019-20: Open Graph, Twitter, canonical and hreflang are exact', () => {
    const doc = head()
    expect(meta(doc, 'property', 'og:type')).toBe('website')
    expect(meta(doc, 'property', 'og:title')).toBe(es.head.title)
    expect(meta(doc, 'property', 'og:description')).toBe(es.head.description)
    expect(meta(doc, 'property', 'og:url')).toBe('https://www.rexi-ai.com/')
    expect(meta(doc, 'property', 'og:site_name')).toBe('RexiAI')
    expect(meta(doc, 'property', 'og:locale')).toBe('es_ES')
    expect(meta(doc, 'property', 'og:locale:alternate')).toBe('en_GB')
    expect(meta(doc, 'property', 'og:image')).toBe('https://www.rexi-ai.com/logo.png')

    expect(meta(doc, 'name', 'twitter:card')).toBe('summary_large_image')
    expect(meta(doc, 'name', 'twitter:image')).toBe('https://www.rexi-ai.com/logo.png')
    expect(meta(doc, 'name', 'twitter:title')).toBe(doc.querySelector('title')?.textContent)
    expect(meta(doc, 'name', 'twitter:description')).toBe(meta(doc, 'name', 'description'))

    expect(doc.head.querySelector('link[rel="canonical"]')?.getAttribute('href')).toBe(
      'https://www.rexi-ai.com/'
    )
    expect(
      doc.head.querySelector('link[rel="alternate"][hreflang="x-default"]')?.getAttribute('href')
    ).toBe('https://www.rexi-ai.com/')

    const hreflangs = Array.from(doc.head.querySelectorAll('link[hreflang]')).map((link) =>
      link.getAttribute('hreflang')
    )
    expect(hreflangs).toEqual(['x-default'])
  })
})
