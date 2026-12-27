import { describe, expect, it } from 'vitest'

import { applyScoreCaps, evaluateQuiz, isQualified, type QuizAnswers } from '../domain/quizScoring'

const HIGH_FIT_ANSWERS: QuizAnswers = {
  entorno: 'm365',
  ia_confidencial: 'sin_controles',
  normativa_brechas: 'exigencia_normativa',
  horas_manuales: 'mas_10h',
  empleados: '50_150',
}

describe('AC-030 Task 2 — Quiz domain scoring, entorno_otro & impact calculation', () => {
  it('AC-030-06: high-fit M365 company qualifies with score 100, 576 annual hours, 72 workdays, and 4 categories', () => {
    const result = evaluateQuiz(HIGH_FIT_ANSWERS, 'yo')

    expect(result.score).toBe(100)
    expect(result.encaja).toBe(true)
    expect(result.horasAnuales).toBe(576)
    expect(result.diasLaborablesAnuales).toBe(72)
    expect(result.costeOportunidad).toBe(28800)
    expect(result.categories.map((c) => c.name)).toEqual([
      'Entorno corporativo',
      'Fuga en IA y canales externos',
      'Cumplimiento y brechas',
      'Carga manual y escala',
    ])
  })

  it('AC-030-07: "Otro entorno" with non-empty comment scores 65 orange, does not disqualify, and preserves entorno_otro', () => {
    const result = evaluateQuiz(
      { ...HIGH_FIT_ANSWERS, entorno: 'otro' },
      'yo',
      '  Servidores on-premise + Nextcloud  '
    )

    expect(result.factors.entorno.score).toBe(65)
    expect(result.factors.entorno.flag).toBe('orange')
    expect(result.factors.entorno.disqualify).toBe(false)
    expect(result.encaja).toBe(true)
    expect(result.entorno_otro).toBe('Servidores on-premise + Nextcloud')
  })

  it('AC-030-08: "Otro entorno" left blank disqualifies with score 0 and empty custom environment reason', () => {
    const result = evaluateQuiz({ ...HIGH_FIT_ANSWERS, entorno: 'otro' }, 'yo', '   ')

    expect(result.score).toBe(0)
    expect(result.encaja).toBe(false)
    expect(result.disqualifyReason).toBe('entorno_sin_especificar')
  })

  it('AC-030-09: company with fewer than 20 employees is disqualified with score 0', () => {
    const result = evaluateQuiz({ ...HIGH_FIT_ANSWERS, empleados: 'menos_20' }, 'yo')

    expect(result.score).toBe(0)
    expect(result.encaja).toBe(false)
    expect(result.disqualifyReason).toBe('menos_20_empleados')
  })

  it('AC-030-10: red flag caps apply (1 red flag <= 38, >=2 red flags <= 20) when not directly disqualified', () => {
    expect(applyScoreCaps(85, 1, false)).toBe(38)
    expect(isQualified(applyScoreCaps(85, 1, false), false)).toBe(false)
    expect(applyScoreCaps(85, 2, false)).toBe(20)
    expect(applyScoreCaps(85, 3, false)).toBe(20)

    const oneOrange = evaluateQuiz({ ...HIGH_FIT_ANSWERS, ia_confidencial: 'controlado' }, 'yo')
    expect(oneOrange.factors.ia_confidencial.flag).toBe('orange')
    expect(oneOrange.factors.ia_confidencial.score).toBe(30)
    expect(oneOrange.encaja).toBe(true)

    const oneRed = evaluateQuiz({ ...HIGH_FIT_ANSWERS, ia_confidencial: 'invalid_value' }, 'yo')
    expect(oneRed.score).toBeLessThanOrEqual(38)
    expect(oneRed.encaja).toBe(false)

    const twoRed = evaluateQuiz(
      { ...HIGH_FIT_ANSWERS, ia_confidencial: 'invalid_value', normativa_brechas: 'invalid_value' },
      'yo'
    )
    expect(twoRed.score).toBeLessThanOrEqual(20)
    expect(twoRed.encaja).toBe(false)
  })

  it('weights match spec 032 (entorno 0.20, ia_confidencial 0.25, sum 1.0)', () => {
    const result = evaluateQuiz(HIGH_FIT_ANSWERS, 'yo')
    expect(result.factors.entorno.weight).toBe(0.2)
    expect(result.factors.ia_confidencial.weight).toBe(0.25)
    expect(result.factors.normativa_brechas.weight).toBe(0.2)
    expect(result.factors.horas_manuales.weight).toBe(0.15)
    expect(result.factors.empleados.weight).toBe(0.1)
    const totalWeight = Object.values(result.factors).reduce((sum, f) => sum + f.weight, 0)
    expect(totalWeight).toBeCloseTo(1.0, 6)
  })

  it('AC-030-11: qualification boundary at score 40 (40 qualifies, 39 does not)', () => {
    expect(isQualified(40, false)).toBe(true)
    expect(isQualified(39, false)).toBe(false)
    expect(isQualified(40, true)).toBe(false)
  })
})
