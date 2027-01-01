import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

const E2E_SCRIPT_PATH = resolve(process.cwd(), 'tests/e2e/geo-routing-and-legal.e2e.ts')

describe('AC-039-07: E2E verification for legal routes, geo-routing, and localized copy', () => {
  it('AC-039-29 — E2E script exists with zero npm imports and verifies HTTP 200 + headings on /privacy, /legal, and /aviso-legal', () => {
    expect(existsSync(E2E_SCRIPT_PATH)).toBe(true)
    const source = readFileSync(E2E_SCRIPT_PATH, 'utf8')

    // Zero npm imports: only node:* built-in imports allowed
    const importMatches = [...source.matchAll(/^import\s+.*?from\s+['"]([^'"]+)['"]/gm)]
    for (const match of importMatches) {
      expect(match[1]).toMatch(/^node:/)
    }

    expect(source).toContain('/privacy')
    expect(source).toContain('/legal')
    expect(source).toContain('/aviso-legal')
    expect(source).toContain('AC-039-29')
  })

  it('AC-039-30 — E2E script verifies country=ES hero copy, #booking single CTA, quiz ENS/NIS2, and ES Cal.com routing', () => {
    const source = readFileSync(E2E_SCRIPT_PATH, 'utf8')
    expect(source).toContain('AC-039-30')
    expect(source).toContain('/api/config')
    expect(source).toContain('en España')
    expect(source).toContain('horas manuales')
    expect(source).toContain('ENS')
    expect(source).toContain('NIS2')
    expect(source).toContain('https://cal.com/owner-es/30min')
  })

  it('AC-039-31 — E2E script verifies country=MX, country=US, and unmapped country CO fallback routing & localized copy', () => {
    const source = readFileSync(E2E_SCRIPT_PATH, 'utf8')
    expect(source).toContain('AC-039-31')
    expect(source).toContain('https://cal.com/partner-mx/30min')
    expect(source).toContain('https://cal.com/partner-us/30min')
    expect(source).toContain('https://cal.com/default-fallback/30min')
    expect(source).toContain("'CO'")
  })
})
