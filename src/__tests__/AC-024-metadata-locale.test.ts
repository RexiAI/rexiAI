import { describe, expect, it } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { fold, repoFile } from './landing-harness'

const LEGACY_BANNED_TERMS = [
  'miami',
  'plomer',
  'plumber',
  'tienda',
  'shop',
  'salon',
  'clinic',
  'recepcionista',
  'receptionist',
  'es_us',
  'en_us',
  '1.200',
  '1,200',
  '600 €/mes',
  '$600',
  'tax-advisor',
  'wa.me',
  'whatsapp',
  'padel',
]

function shapeOf(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(shapeOf)
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => [k, shapeOf(v)])
    )
  }
  return typeof value
}

function collectStrings(value: unknown, pathPrefix = ''): Array<{ path: string; value: string }> {
  if (typeof value === 'string') return [{ path: pathPrefix, value }]
  if (Array.isArray(value)) {
    return value.flatMap((item, idx) => collectStrings(item, `${pathPrefix}[${idx}]`))
  }
  if (value !== null && typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) =>
      collectStrings(v, pathPrefix ? `${pathPrefix}.${k}` : k)
    )
  }
  return []
}

const SHARED_IDENTIFIERS = new Set([
  'switcher.es',
  'switcher.en',
  'about.name',
  'about.email',
  'about.githubLabel',
  'about.githubUrl',
  'contact.email',
])

function metaContent(doc: Document, selector: string): string | null {
  return doc.querySelector(selector)?.getAttribute('content') ?? null
}

function assertLeafTranslated(path: string, esVal: string, enVal: string | undefined): void {
  expect(esVal.trim().length, `empty es leaf at ${path}`).toBeGreaterThan(0)
  expect(enVal?.trim().length, `empty en leaf at ${path}`).toBeGreaterThan(0)
  if (!SHARED_IDENTIFIERS.has(path) && !path.endsWith('.id')) {
    expect(esVal, `untranslated leaf at ${path}`).not.toBe(enVal)
  }
}

describe('AC-024-02: Document head metadata and es_ES / en locale parity', () => {
  it('AC-024-04: Static index.html head matches Spanish B2B DLP & Secure Automation metadata', () => {
    const doc = new DOMParser().parseFromString(repoFile('index.html'), 'text/html')

    expect(doc.documentElement.getAttribute('lang')).toBe('es')
    expect(es.head.title).toBe(
      'RexiAI | Ciberseguridad DLP (Microsoft 365) y Automatización Segura para Empresas'
    )
    expect(doc.title).toBe(es.head.title)
    expect(metaContent(doc, 'meta[name="description"]')).toBe(es.head.description)
    expect(metaContent(doc, 'meta[property="og:title"]')).toBe(es.head.title)
    expect(metaContent(doc, 'meta[property="og:description"]')).toBe(es.head.description)
    expect(metaContent(doc, 'meta[name="twitter:title"]')).toBe(es.head.title)
    expect(metaContent(doc, 'meta[name="twitter:description"]')).toBe(es.head.description)
    expect(metaContent(doc, 'meta[property="og:locale"]')).toBe('es_ES')
    expect(metaContent(doc, 'meta[property="og:locale:alternate"]')).toBe('en_GB')
  })

  it('AC-024-05: Spanish and English dictionaries maintain exact shape and translation parity', () => {
    expect(shapeOf(en)).toEqual(shapeOf(es))
    expect(es.head.locale).toBe('es_ES')
    expect(es.head.alternate).toBe('en_GB')
    expect(en.head.locale).toBe('en_GB')
    expect(en.head.alternate).toBe('es_ES')

    const enMap = new Map(collectStrings(en).map((entry) => [entry.path, entry.value]))
    for (const { path, value } of collectStrings(es)) {
      assertLeafTranslated(path, value, enMap.get(path))
    }
  })

  it('AC-024-06: 100% legacy SMB/Miami demolition and strict NDA compliance across head and locales', () => {
    const sources = [
      {
        name: 'index.html',
        text: repoFile('index.html').replace(
          'https://connect.facebook.net/en_US/fbevents.js',
          'https://connect.facebook.net/fbevents.js',
        ),
      },
      { name: 'src/i18n/locales/es.ts', text: repoFile('src/i18n/locales/es.ts') },
      { name: 'src/i18n/locales/en.ts', text: repoFile('src/i18n/locales/en.ts') },
      { name: 'src/i18n/locales/es/landing.ts', text: repoFile('src/i18n/locales/es/landing.ts') },
      { name: 'src/i18n/locales/es/support.ts', text: repoFile('src/i18n/locales/es/support.ts') },
      { name: 'src/i18n/locales/en/landing.ts', text: repoFile('src/i18n/locales/en/landing.ts') },
      { name: 'src/i18n/locales/en/support.ts', text: repoFile('src/i18n/locales/en/support.ts') },
    ]

    for (const { name, text } of sources) {
      const folded = fold(text)
      for (const term of LEGACY_BANNED_TERMS) {
        expect(folded, `banned term "${term}" found in ${name}`).not.toContain(term)
      }
      expect(text, `USD symbol found in ${name}`).not.toContain('$')
    }
  })

  it('AC-024-07: Zero em-dashes and zero en-dashes in rendered metadata and dictionaries', () => {
    for (const file of [
      'index.html',
      'src/i18n/locales/es.ts',
      'src/i18n/locales/en.ts',
      'src/i18n/locales/es/landing.ts',
      'src/i18n/locales/es/support.ts',
      'src/i18n/locales/en/landing.ts',
      'src/i18n/locales/en/support.ts',
    ]) {
      const content = repoFile(file)
      expect(content, `em-dash found in ${file}`).not.toContain('\u2014')
      expect(content, `en-dash found in ${file}`).not.toContain('\u2013')
    }
  })
})
