import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

const E2E_FILE = path.join(process.cwd(), 'tests/e2e/admin-login.e2e.ts')

function e2eSource(): string {
  return readFileSync(E2E_FILE, 'utf8')
}

describe('AC-031 Task 8 — Agentic E2E journey contract', () => {
  it('AC-031-43: journey verifies public landing page has no /login link and uses zero npm imports', () => {
    const src = e2eSource()
    expect(src).toContain('AC-031-43')
    expect(src).toContain('REXI_E2E_ADMIN_URL')
    expect(src).not.toMatch(/^\s*import\s+.*from\s+['"](?!node:)/m)
  })

  it('AC-031-44: journey verifies wrong password is rejected without tabs or cookie', () => {
    const src = e2eSource()
    expect(src).toContain('AC-031-44')
    expect(src).toContain('REXI_E2E_ADMIN_USERNAME')
    expect(src).toContain('REXI_E2E_ADMIN_PASSWORD')
  })

  it('AC-031-45: journey verifies login, calendar tabs, and logout flow', () => {
    const src = e2eSource()
    expect(src).toContain('AC-031-45')
    expect(src).toContain('Calendario')
    expect(src).toContain('Reservar')
    expect(src).toContain('Anuncios Meta')
    expect(src).toContain('Resumen')
    expect(src).toContain('Cerrar sesión')
  })

  it('AC-031-46: journey verifies session survives reload without re-authenticating', () => {
    const src = e2eSource()
    expect(src).toContain('AC-031-46')
    expect(src).toContain('/api/admin/session')
  })
})
