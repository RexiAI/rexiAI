// AC-020 Task 9 — locale parity (20-acceptance/AC-020-09-locale-parity.md).
// Migrated to Spec 024 B2B dictionary & es_ES / en_GB metadata while preserving AC-020-21..22.
import { describe, expect, it } from 'vitest'

import { en, es } from '../i18n/dictionary'

import { fold, repoFile } from './landing-harness'

function shapeOf(value: unknown): unknown {
  if (Array.isArray(value)) return { array: value.length, of: value.map(shapeOf) }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value)
        .sort()
        .map((key) => [key, shapeOf((value as Record<string, unknown>)[key])])
    )
  }
  return typeof value
}

const RETIRED_OFFER_IDS = ['saas-products', 'websites-and-apps', 'plumber', 'shop', 'salon']
const RETIRED_OFFER_COPY = [
  'productos saas',
  'webs y aplicaciones',
  'websites and apps',
  'herramientas internas',
  'internal tools',
  'saas products',
]

function expectRetiredOfferGone(dictionary: string): void {
  for (const retiredId of RETIRED_OFFER_IDS) expect(dictionary).not.toContain(retiredId)
  for (const retiredCopy of RETIRED_OFFER_COPY) {
    expect(fold(dictionary)).not.toContain(retiredCopy)
  }
}

describe('AC-020 locale parity', () => {
  it('AC-020-21: identical shape, retired offer ids gone', () => {
    expect(shapeOf(es)).toEqual(shapeOf(en))

    expectRetiredOfferGone(JSON.stringify({ es, en }))

    expect(es.services.examples.map((example) => example.id)).toEqual(
      en.services.examples.map((example) => example.id)
    )
  })

  it('AC-020-22: rejected labels, legacy SMB terms gone; ES primary with es_ES / en_GB', () => {
    const dictionary = fold(JSON.stringify({ es, en }))
    expect(dictionary).not.toContain('negocios de barrio')
    expect(dictionary).not.toContain('pymes de barrio')
    expect(dictionary).not.toContain('fontaner')
    expect(dictionary).not.toContain('ingles ejecutivo')
    expect(dictionary).not.toContain('miami')

    const html = repoFile('index.html')
    expect(html).toContain('lang="es"')
    expect(html).toContain('content="es_ES"')
    expect(html).toContain('content="en_GB"')
    expect(es.head.locale).toBe('es_ES')
    expect(es.head.alternate).toBe('en_GB')
    expect(en.head.locale).toBe('en_GB')
    expect(en.head.alternate).toBe('es_ES')
  })
})
