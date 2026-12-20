// AC-020 Task 10 traceability guard — the landing E2E journey
// (20-acceptance/AC-020-10-e2e-landing.md).
// Migrated to Spec 024 B2B DLP & Secure Automation assertions while preserving AC-020-23..27.
import fs from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { repoFile } from './landing-harness'

const JOURNEY = 'tests/e2e/landing.e2e.ts'

function journey(): string {
  const file = path.join(process.cwd(), JOURNEY)
  expect(fs.existsSync(file), `${JOURNEY} is missing`).toBe(true)
  return repoFile(JOURNEY)
}

describe('AC-020 e2e landing registration', () => {
  it('AC-020-23: zero-import script, target URL from REXI_E2E_SITE_URL', () => {
    const src = journey()
    const specs = [...src.matchAll(/from\s+'([^']+)'/g)].map((match) => match[1])
    expect(specs.length).toBeGreaterThan(0)
    for (const spec of specs) expect(spec.startsWith('node:'), spec).toBe(true)
    expect(src).not.toMatch(/require\(|from\s+'[^n]/)
    expect(src).toContain('REXI_E2E_SITE_URL')
    expect(src).toMatch(/process\.env\.REXI_E2E_SITE_URL/)
    expect(src).toContain(`node ${JOURNEY}`)
  })

  it('AC-020-24: exact B2B headline/eyebrow, Spain present, Miami and Salamanca absent from hero/title', () => {
    const src = journey()
    expect(src).toContain('AC-020-24')
    expect(src).toContain(
      'Prevención de fuga de datos (DLP) y automatización segura · Pymes B2B en España'
    )
    expect(src).toContain(
      'Cierra las fugas de datos de tu empresa sin depender de informes que nadie ejecuta.'
    )
    expect(src).toMatch(/Miami is absent from the landing/)
    expect(src).toMatch(/Salamanca is absent from the hero/)
  })

  it('AC-020-25: closed-scope engagement formats without public prices, no 30 EUR, no USD', () => {
    const src = journey()
    expect(src).toContain('AC-020-25')
    expect(src).toContain('Solo lectura · Alcance cerrado')
    expect(src).toContain('En producción · Alcance cerrado')
    expect(src).toContain('Read-only · Closed scope')
    expect(src).toContain('Production deployment · Closed scope')
    expect(src).toContain('30 EUR')
  })

  it('AC-020-26: bio (Valladolid), #services secondary CTA, 5 FAQ items, nav Hablemos', () => {
    const src = journey()
    expect(src).toContain('AC-020-26')
    expect(src).toContain('Valladolid')
    expect(src).toContain('#services')
    expect(src).toMatch(/FAQ renders 5 items/)
    expect(src).toContain('Hablemos')
  })

  it('AC-020-27: two B2B capabilities, primary CTA scrolls to #booking, ES/EN switch', () => {
    const src = journey()
    expect(src).toContain('AC-020-27')
    expect(src).toMatch(/two B2B capability cards/)
    expect(src).toContain('#booking')
    expect(src).toContain(
      'Close the data leaks in your company without relying on reports nobody executes.'
    )
    expect(src).toMatch(/aria-label="English"/)
    expect(src).toMatch(/aria-label="Español"/)
    expect(src).toMatch(/document title changes with the locale/)
  })
})
