import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'

import { parseQuizSubmit } from '../../api/_lib/quiz/parseQuizSubmit'
import { buildTags, buildQuizPayload } from '../funnel/quizPayload'
import { QUIZ_QUESTIONS, type FunnelAnswers } from '../funnel/quizQuestions'
import { applyScoreCaps, calcular } from '../funnel/quizScoring'

const CONTACT = {
  nombre: 'Marta Ruiz',
  empresa: 'Norte SA',
  email: 'marta@norte.es',
  telefono: '+34 611222333',
}

function answersFromIndices(indices: number[]): FunnelAnswers {
  const at = (questionIndex: number, index: number): string =>
    QUIZ_QUESTIONS[questionIndex].options[index].value
  return {
    entorno: at(0, indices[0]),
    ia_confidencial: at(1, indices[1]),
    normativa_brechas: at(2, indices[2]),
    empleados: at(3, indices[3]),
    urgencia: at(4, indices[4]),
  }
}

const indicesArb = fc.tuple(
  fc.integer({ min: 0, max: QUIZ_QUESTIONS[0].options.length - 1 }),
  fc.integer({ min: 0, max: QUIZ_QUESTIONS[1].options.length - 1 }),
  fc.integer({ min: 0, max: QUIZ_QUESTIONS[2].options.length - 1 }),
  fc.integer({ min: 0, max: QUIZ_QUESTIONS[3].options.length - 1 }),
  fc.integer({ min: 0, max: QUIZ_QUESTIONS[4].options.length - 1 })
)

const answersArb: fc.Arbitrary<FunnelAnswers> = indicesArb.map((indices) =>
  answersFromIndices([...indices])
)

describe('PROP 035 funnel scoring and payload invariants (spec 036)', () => {
  it('keeps score, qualification, level and tags consistent for any answer set', () => {
    fc.assert(
      fc.property(answersArb, (answers) => {
        const result = calcular(answers)
        expect(result.score).toBeGreaterThanOrEqual(0)
        expect(result.score).toBeLessThanOrEqual(100)
        expect(result.encaja).toBe(result.score >= 40)
        if (result.encaja) {
          expect(['critico', 'alto', 'medio']).toContain(result.nivel)
        } else {
          expect(result.nivel).toBe('no_encaja')
        }
        expect(result).not.toHaveProperty('coste')
        expect(result).not.toHaveProperty('horasAnio')
        if (result.prioridad === 'alta') {
          expect(result.encaja).toBe(true)
          expect(result.conFecha).toBe(true)
          expect(result.score).toBeGreaterThanOrEqual(80)
          expect(['m365', 'mixto']).toContain(answers.entorno)
        }
        const tags = buildTags(result, answers, 'organico')
        expect(tags[0]).toBe(result.encaja ? 'encaja' : 'no_encaja')
        expect(tags).toContain(`nivel_${result.nivel}`)
        expect(tags).toContain(`entorno-${answers.entorno}`)
        expect(tags).toContain(`exposicion-${answers.ia_confidencial}`)
        expect(tags).toContain(`catalizador-${answers.normativa_brechas}`)
        expect(tags).toContain(`equipo-${answers.empleados}`)
        expect(tags).toContain(`urgencia-${answers.urgencia}`)
        expect(tags.some((tag) => tag.startsWith('sector-'))).toBe(false)
        expect(tags.some((tag) => tag.startsWith('entorno_'))).toBe(false)
        expect(tags.some((tag) => tag.startsWith('empleados_'))).toBe(false)
      }),
      { numRuns: 60 }
    )
  })

  it('always produces a payload the server parser accepts, with cyber keys and no cost metrics', () => {
    fc.assert(
      fc.property(answersArb, (answers) => {
        const payload = buildQuizPayload({ answers, contact: CONTACT })
        const parsed = parseQuizSubmit(payload)
        expect(parsed).not.toBeNull()
        expect(parsed?.nombre).toBe(CONTACT.nombre)
        expect(parsed?.email).toBe(CONTACT.email)
        expect(parsed?.score).toBe(calcular(answers).score)
        expect(payload.locale).toBe('es')
        expect(payload.answers).toEqual(answers)
        expect(payload.rol).toBe('')
        expect(payload.entorno_otro).toBe('')
        expect(payload.disqualify_reason).toBe(calcular(answers).disqualifyReason)
        expect(payload).not.toHaveProperty('coste_oportunidad')
        expect(payload).not.toHaveProperty('horas_anuales')
        expect(payload).not.toHaveProperty('dias_laborables_anuales')
        const answerMap = payload.answers as Record<string, string>
        for (const forbidden of ['sector', 'volumen', 'tiempo', 'equipo', 'horas_manuales']) {
          expect(answerMap).not.toHaveProperty(forbidden)
        }
        for (const forbidden of [
          'name',
          'phone',
          'company',
          'sector',
          'frecuencia',
          'minutos_tarea',
          'tamano',
          'urgencia',
          'coste_anual',
          'coste_hora',
          'descartado',
          'source',
        ]) {
          expect(payload).not.toHaveProperty(forbidden)
        }
      }),
      { numRuns: 60 }
    )
  })

  it('score caps never exceed their ceiling', () => {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 4 }),
        fc.integer({ min: 0, max: 4 }),
        (rawScore, redFlags, orangeFlags) => {
          const capped = applyScoreCaps(rawScore, redFlags, orangeFlags)
          expect(capped).toBeLessThanOrEqual(Math.round(rawScore))
          if (redFlags === 1) {
            expect(capped).toBeLessThanOrEqual(38)
          }
          if (redFlags >= 2) {
            expect(capped).toBeLessThanOrEqual(20)
          }
          if (redFlags === 0 && orangeFlags >= 2) {
            expect(capped).toBeLessThanOrEqual(38)
          }
        }
      ),
      { numRuns: 50 }
    )
  })
})
