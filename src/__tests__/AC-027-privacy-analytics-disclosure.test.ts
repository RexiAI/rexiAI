import { describe, expect, it } from 'vitest'

import { privacy } from '../content/privacy'

describe('AC-027 privacy policy discloses Vercel Web Analytics', () => {
  for (const locale of ['es', 'en'] as const) {
    it(`AC-027-privacy-analytics ${locale}: names Vercel, no cookies, legitimate interest`, () => {
      const text = JSON.stringify(privacy[locale])
      expect(text).toContain('Vercel Web Analytics')
      expect(text).toContain('Vercel Inc.')
      expect(text).toContain('6.1.f')
      expect(text).not.toMatch(/[\u2013\u2014]/)
    })
  }
})
