import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

const E2E_PATH = path.resolve(process.cwd(), 'tests/e2e/quiz-and-cookies.e2e.ts')
const TESTS_DIR = path.resolve(process.cwd(), 'src/__tests__')

describe('AC-032-05 — Updated AC-030 tests & CDP E2E script verification', () => {
  it('AC-032-24: AC-030 quiz tests remove frecuencia_fuga and Pregunta 1 de 6', () => {
    const files = [
      'AC-030-02-scoring.test.ts',
      'AC-030-03-quiz-ui.test.ts',
      'AC-030-04-result-page.test.ts',
      'AC-030-05-routing-ctas.test.ts',
    ]
    for (const file of files) {
      const text = readFileSync(path.join(TESTS_DIR, file), 'utf8')
      expect(text, file).not.toContain('frecuencia_fuga')
      expect(text, file).not.toContain('Pregunta 1 de 6')
    }
    expect(readdirSync(TESTS_DIR).filter((f) => f.startsWith('AC-032-')).length).toBeGreaterThan(0)
  })

  it('AC-032-25: E2E script covers cookie banner ES copy, canonical /privacy, Meta Pixel gating, and footer reopening', () => {
    const script = readFileSync(E2E_PATH, 'utf8')
    expect(script).toContain('/privacy')
    expect(script).toContain('connect.facebook.net')
    expect(script).toContain('rexi_cookie_consent')
    expect(script).toContain('Preferencias de cookies')
    expect(script).not.toMatch(/from ['"](?!node:)/)
  })

  it('AC-032-26: E2E script covers /quiz layout, live ES/EN switch, and navigation to /result', () => {
    const script = readFileSync(E2E_PATH, 'utf8')
    expect(script).toContain('5 preguntas · 1 minuto')
    expect(script).toContain('17%')
    expect(script).toContain('YOUR DIAGNOSTIC · Question 2 of 5')
    expect(script).toContain("window.location.pathname === '/result'")
  })

  it('AC-032-27: E2E script covers /result euro cost, Cal.com iframe, EN switch, and legacy /resultado alias', () => {
    const script = readFileSync(E2E_PATH, 'utf8')
    expect(script).toContain('28.800 €')
    expect(script).toContain('Critical risk · 100/100')
    expect(script).toContain('Cookie preferences')
    expect(script).toContain('/resultado')
  })

  it('AC-032-28: E2E script asserts no horizontal overflow at 1280px and 390px viewports', () => {
    const script = readFileSync(E2E_PATH, 'utf8')
    expect(script).toContain('[1280, 390]')
    expect(script).toContain('scrollWidth <= fit.innerWidth')
  })
})
