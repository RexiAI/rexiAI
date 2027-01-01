import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

const ROOT = process.cwd()

function read(rel: string): string {
  return readFileSync(path.resolve(ROOT, rel), 'utf8')
}

describe('AC-035 Task 8 — walkthrough local y lista de traspaso', () => {
  it('AC-035-42 — el README explica el recorrido local', () => {
    const readme = read('README.md')
    expect(readme).toContain('npm run dev')
    expect(readme).toContain('http://localhost:5173/quiz')
    expect(readme).toContain('http://localhost:5173/result')
    expect(readme).toContain('http://localhost:5173/thank-you')
    expect(readme).toMatch(/simulat|simulad/i)
    expect(readme).toContain('375×548')
    expect(readme).toContain('1280')
  })

  it('AC-035-43 — las cuatro ramas quedan registradas con sus eventos y su payload', () => {
    const report = read('specs/035-migracion-template-ia-founders/30-report.md')
    expect(report).toContain('## Walkthrough: cuatro ramas')
    const expected = [
      'InitiateCheckout',
      'QuizPregunta1',
      'QuizPregunta2',
      'QuizPregunta3',
      'QuizPregunta4',
      'QuizPregunta5',
      'QuizFormularioVisto',
      'QuizFormularioEnviado',
      'VeAgenda',
      'VeCalendario',
      'AgendaReservada',
      'VeGracias',
      'ResultadoSinFecha',
      'ResultadoNoEncaja',
      'QuizDescartado',
    ]
    for (const token of expected) {
      expect(report, token).toContain(token)
    }
    expect(report).toContain('window.__payload')
    const jsonBlocks = [...report.matchAll(/```json\n([\s\S]*?)```/g)].map((match) => match[1])
    expect(jsonBlocks.length).toBeGreaterThanOrEqual(3)
    for (const block of jsonBlocks) {
      expect(() => JSON.parse(block)).not.toThrow()
    }
    expect(report).toMatch(/conservad/i)
    expect(report).toMatch(/vaciad/i)
    expect(report).toMatch(/nuev/i)
  })

  it('AC-035-44 — la comprobación de medidas queda registrada', () => {
    const report = read('specs/035-migracion-template-ia-founders/30-report.md')
    expect(report).toContain('375×548')
    expect(report).toContain('1280')
    expect(report).toMatch(/sin ilustración/i)
    expect(report).toMatch(/ilustración visible/i)
    expect(report).toMatch(/encaja/i)
    expect(report).toMatch(/no encaja/i)
    expect(report).toContain('sin-empresa')
  })

  it('AC-035-45 — la lista de traspaso separa Cal.com, Make y la publicación', () => {
    const doc = read('docs/migracion-quiz/02-cal-com-y-make.md')
    expect(doc).toContain('PERSONA.duracion')
    expect(doc).toContain('30 min')
    expect(doc).toMatch(/nombre y email/i)
    expect(doc).toMatch(/requires confirmation/i)
    expect(doc).toContain('https://www.rexi-ai.com/thank-you')
    expect(doc).toContain('/api/cal-webhook')
    expect(doc).toContain('CAL_WEBHOOK_SECRET')
    expect(doc).toMatch(/ya no llama a\s+Make/i)
    expect(doc).toContain('CompleteRegistration')
    expect(doc).toContain('Lead')
    expect(doc).toContain('Schedule')
    expect(doc).toContain('Conversions API')
    expect(doc).toMatch(/No publiques ni fusiones/i)
  })
})
