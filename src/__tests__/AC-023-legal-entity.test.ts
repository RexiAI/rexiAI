// AC-023-01: legal identity from VITE_LEGAL_* env, placeholders otherwise
// (personal data stays out of git — decision 1 in 45-decisions.md).
import { afterEach, describe, expect, it, vi } from 'vitest'

async function load(env: Record<string, string> = {}) {
  vi.resetModules()
  vi.unstubAllEnvs()
  for (const key of ['NAME', 'NIF', 'ADDRESS', 'EMAIL']) vi.stubEnv(`VITE_LEGAL_${key}`, '')
  for (const [k, v] of Object.entries(env)) vi.stubEnv(`VITE_LEGAL_${k}`, v)
  return import('../content/legalEntity')
}

afterEach(() => vi.unstubAllEnvs())

describe('legal entity', () => {
  it('AC-023-01-01 name falls back to a placeholder, no personal data in source', async () => {
    const { LEGAL_ENTITY } = await load()
    expect(LEGAL_ENTITY.name).toBe('«NOMBRE Y APELLIDOS»')
  })
  it('AC-023-01-02 address falls back to a placeholder', async () => {
    const { LEGAL_ENTITY } = await load()
    expect(LEGAL_ENTITY.address).toBe('«DIRECCIÓN FISCAL COMPLETA»')
  })
  it('AC-023-01-03 email default reused', async () => {
    const { LEGAL_ENTITY } = await load()
    expect(LEGAL_ENTITY.email).toBe('info@rexi-ai.com')
  })
  it('AC-023-01-04 env overrides default', async () => {
    const { LEGAL_ENTITY } = await load({ NAME: 'Otro Nombre' })
    expect(LEGAL_ENTITY.name).toBe('Otro Nombre')
  })
  it('AC-023-01-05 NIF not provided when unset or whitespace', async () => {
    expect((await load()).hasNif).toBe(false)
    const ws = await load({ NIF: '   ' })
    expect(ws.hasNif).toBe(false)
    expect(ws.LEGAL_ENTITY.nif).toBe('«NIF»')
  })
  it('AC-023-01-06 NIF provided', async () => {
    const m = await load({ NIF: 'X1234567Z' })
    expect(m.hasNif).toBe(true)
    expect(m.LEGAL_ENTITY.nif).toBe('X1234567Z')
  })
})
