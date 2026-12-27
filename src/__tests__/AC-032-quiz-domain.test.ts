import { describe, expect, it } from 'vitest'

import { QUESTION_LABELS } from '../../api/_lib/quiz/quizEmailBody'
import {
  getQuizQuestions,
  getRolOptions,
  QUIZ_QUESTIONS,
  ROL_OPTIONS,
  ROL_WEIGHT,
} from '../domain/quizQuestions'
import { applyScoreCaps, evaluateQuiz, isQualified, type QuizAnswers } from '../domain/quizScoring'
import { buildCategories } from '../domain/quizScoringReport'
import { validateContactForm } from '../domain/quizValidation'
import { INITIAL_ANSWERS } from '../pages/quizSubmission'

const HIGH_FIT_ANSWERS: QuizAnswers = {
  entorno: 'm365',
  ia_confidencial: 'sin_controles',
  normativa_brechas: 'exigencia_normativa',
  horas_manuales: 'mas_10h',
  empleados: '50_150',
}

describe('AC-032-02 — Quiz domain 5 questions, updated weights, 4 categories & ES/EN i18n', () => {
  it('AC-032-06: QUIZ_QUESTIONS defines exactly 5 active questions with weights summing to 1.00', () => {
    const expectedIds = [
      'entorno',
      'ia_confidencial',
      'normativa_brechas',
      'horas_manuales',
      'empleados',
    ]
    expect(QUIZ_QUESTIONS.map((q) => q.id)).toEqual(expectedIds)
    expect(getQuizQuestions('es').map((q) => q.id)).toEqual(expectedIds)
    expect(Object.keys(INITIAL_ANSWERS)).toEqual(expectedIds)
    expect(Object.keys(QUESTION_LABELS)).toEqual(expectedIds)
    expect(JSON.stringify(QUIZ_QUESTIONS)).not.toContain('frecuencia_fuga')
    expect(INITIAL_ANSWERS).not.toHaveProperty('frecuencia_fuga')
    expect(QUESTION_LABELS).not.toHaveProperty('frecuencia_fuga')

    const weights = Object.fromEntries(QUIZ_QUESTIONS.map((q) => [q.id, q.weight]))
    expect(weights).toEqual({
      entorno: 0.2,
      ia_confidencial: 0.25,
      normativa_brechas: 0.2,
      horas_manuales: 0.15,
      empleados: 0.1,
    })
    const total = QUIZ_QUESTIONS.reduce((sum, q) => sum + q.weight, 0) + ROL_WEIGHT
    expect(total).toBeCloseTo(1.0, 6)
  })

  it('AC-032-07: getQuizQuestions("en") and getRolOptions("en") match scoring metadata with EN copy', () => {
    const esQuestions = getQuizQuestions('es')
    const enQuestions = getQuizQuestions('en')
    expect(enQuestions).toHaveLength(5)

    enQuestions.forEach((enQ, idx) => {
      const esQ = esQuestions[idx]
      expect(enQ.id).toBe(esQ.id)
      expect(enQ.weight).toBe(esQ.weight)
      expect(enQ.title).not.toBe(esQ.title)
      expect(enQ.subtitle).not.toBe(esQ.subtitle)
      expect(enQ.options).toHaveLength(esQ.options.length)
      enQ.options.forEach((enOpt, optIdx) => {
        const esOpt = esQ.options[optIdx]
        expect(enOpt.value).toBe(esOpt.value)
        expect(enOpt.score).toBe(esOpt.score)
        expect(enOpt.flag).toBe(esOpt.flag)
        expect(enOpt.horasSemana).toBe(esOpt.horasSemana)
        expect(enOpt.disqualify).toBe(esOpt.disqualify)
        expect(enOpt.requiresText).toBe(esOpt.requiresText)
      })
    })

    expect(enQuestions[0].title).toBe('What main work environment does your company use?')
    expect(enQuestions[4].options.find((o) => o.value === 'menos_20')?.label).toBe(
      'Fewer than 20 employees'
    )

    const enRoles = getRolOptions('en')
    expect(enRoles).toHaveLength(ROL_OPTIONS.length)
    enRoles.forEach((enRole, idx) => {
      expect(enRole.value).toBe(ROL_OPTIONS[idx].value)
      expect(enRole.score).toBe(ROL_OPTIONS[idx].score)
      expect(enRole.flag).toBe(ROL_OPTIONS[idx].flag)
    })
    expect(enRoles[0].label).toBe('Me (Executive / CEO / CIO / CISO / IT Lead)')
  })

  it('AC-032-08: high-fit company scores 100, computes annual impact, and builds 4 localized categories', () => {
    const result = evaluateQuiz(HIGH_FIT_ANSWERS, 'yo')

    expect(result.score).toBe(100)
    expect(result.encaja).toBe(true)
    expect(result.nivel).toBe('critico')
    expect(result.horasAnuales).toBe(576)
    expect(result.diasLaborablesAnuales).toBe(72)
    expect(result.costeOportunidad).toBe(28800)
    expect(result.categories.map((c) => c.name)).toEqual([
      'Entorno corporativo',
      'Fuga en IA y canales externos',
      'Cumplimiento y brechas',
      'Carga manual y escala',
    ])
    expect(result.categories.map((c) => c.score)).toEqual([100, 100, 100, 100])

    const enCategories = buildCategories(result.factors, HIGH_FIT_ANSWERS, '', 'en')
    expect(enCategories.map((c) => c.name)).toEqual([
      'Corporate environment',
      'AI & external channel leakage',
      'Compliance & breaches',
      'Manual load & scale',
    ])
    enCategories.forEach((cat, idx) => {
      expect(cat.score).toBe(result.categories[idx].score)
      expect(cat.summary).not.toBe(result.categories[idx].summary)
    })
  })

  it('AC-032-09: custom environment (otro) qualifies with trimmed comment and disqualifies when blank', () => {
    const qualified = evaluateQuiz(
      { ...HIGH_FIT_ANSWERS, entorno: 'otro' },
      'yo',
      '  Nextcloud on-premise  '
    )
    expect(qualified.factors.entorno.score).toBe(65)
    expect(qualified.factors.entorno.flag).toBe('orange')
    expect(qualified.factors.entorno.disqualify).toBe(false)
    expect(qualified.encaja).toBe(true)
    expect(qualified.entorno_otro).toBe('Nextcloud on-premise')

    const disqualified = evaluateQuiz({ ...HIGH_FIT_ANSWERS, entorno: 'otro' }, 'yo', '   ')
    expect(disqualified.score).toBe(0)
    expect(disqualified.encaja).toBe(false)
    expect(disqualified.disqualifyReason).toBe('entorno_sin_especificar')
  })

  it('AC-032-10: company size boundary (menos_20 disqualifies, 20_50 qualifies)', () => {
    const small = evaluateQuiz({ ...HIGH_FIT_ANSWERS, empleados: 'menos_20' }, 'yo')
    expect(small.score).toBe(0)
    expect(small.encaja).toBe(false)
    expect(small.disqualifyReason).toBe('menos_20_empleados')

    const boundary = evaluateQuiz({ ...HIGH_FIT_ANSWERS, empleados: '20_50' }, 'yo')
    expect(boundary.factors.empleados.score).toBe(95)
    expect(boundary.factors.empleados.flag).toBe('green')
    expect(boundary.encaja).toBe(true)
  })

  it('AC-032-11: red flag caps, qualification threshold, and mixed-score category mapping hold', () => {
    expect(applyScoreCaps(85, 1, false)).toBeLessThanOrEqual(38)
    expect(isQualified(applyScoreCaps(85, 1, false), false)).toBe(false)
    expect(applyScoreCaps(85, 2, false)).toBeLessThanOrEqual(20)
    expect(isQualified(applyScoreCaps(85, 2, false), false)).toBe(false)
    expect(isQualified(40, false)).toBe(true)
    expect(isQualified(39, false)).toBe(false)

    const mixed = evaluateQuiz(
      {
        entorno: 'google',
        ia_confidencial: 'controlado',
        normativa_brechas: 'preventivo',
        horas_manuales: 'entre_2_5h',
        empleados: '20_50',
      },
      'solo_informo'
    )
    expect(mixed.categories.map((c) => c.score)).toEqual([95, 30, 65, 85])
    expect(mixed.horasAnuales).toBe(168)
    expect(mixed.costeOportunidad).toBe(8400)
  })

  it('AC-032-12: validateContactForm returns localized ES and EN error messages', () => {
    const emptyValues = {
      nombre: '',
      empresa: '',
      email: 'bad',
      phonePrefix: '+34',
      phoneNumber: '',
      rol: '' as const,
    }
    expect(validateContactForm(emptyValues, true, 'es')).toEqual({
      nombre: 'Indica tu nombre.',
      email: 'Introduce un email corporativo válido.',
      telefono: 'Indica un teléfono de contacto para coordinar el diagnóstico.',
      rol: 'Selecciona tu rol en la decisión.',
    })
    expect(validateContactForm(emptyValues, true, 'en')).toEqual({
      nombre: 'Please enter your name.',
      email: 'Please enter a valid work email.',
      telefono: 'Please provide a contact phone number to coordinate the diagnostic.',
      rol: 'Please select your role in the decision.',
    })

    const shortPhone = {
      ...emptyValues,
      nombre: 'Ana',
      email: 'a@b.es',
      phoneNumber: '123',
      rol: 'yo' as const,
    }
    expect(validateContactForm(shortPhone, true, 'es').telefono).toBe(
      'Introduce un número de teléfono válido.'
    )
    expect(validateContactForm(shortPhone, true, 'en').telefono).toBe(
      'Please enter a valid phone number.'
    )
  })
})
