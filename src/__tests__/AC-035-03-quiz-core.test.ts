import { describe, expect, it } from 'vitest'

import { parseNoEncajaSubmit, parseQuizSubmit } from '../../api/_lib/quiz/parseQuizSubmit'
import type { AttributionData } from '../domain/quizAttributionStore'
import { buildNoEncajaPayload, buildQuizPayload } from '../funnel/quizPayload'
import { PESOS, QUIZ_QUESTIONS, type FunnelAnswers } from '../funnel/quizQuestions'
import { applyScoreCaps, calcular, isQualified } from '../funnel/quizScoring'

const ANSWERS: FunnelAnswers = {
  entorno: 'm365',
  ia_confidencial: 'sin_controles',
  normativa_brechas: 'exigencia_normativa',
  empleados: '50_150',
  urgencia: '3-meses',
}

const ATTRIBUTION: AttributionData = {
  utm_source: 'meta',
  utm_medium: 'cpc',
  utm_campaign: 'enero',
  utm_content: 'ad1',
  utm_term: 'ciberseguridad',
  fbclid: 'click-1',
  landing_url: 'https://www.rexi-ai.com/quiz?utm_source=meta',
  query_params: '?utm_source=meta',
}

const CONTACT = {
  nombre: 'Marta Ruiz',
  empresa: 'Norte SA',
  email: 'marta@norte.es',
  telefono: '+34 611222333',
}

describe('AC-035 Task 3 — preguntas, puntuación y payload (spec 036)', () => {
  it('AC-035-11 — las cinco preguntas de ciberseguridad y el filtro de entorno', () => {
    expect(QUIZ_QUESTIONS.map((question) => question.id)).toEqual([
      'entorno',
      'ia_confidencial',
      'normativa_brechas',
      'empleados',
      'urgencia',
    ])
    const first = QUIZ_QUESTIONS[0]
    const last = first.options[first.options.length - 1]
    expect(last.value).toBe('otro')
    expect(last.salida).toBe(true)
    expect(last.score).toBe(0)
    expect(last.flag).toBe('red')
    const google = first.options.find((option) => option.value === 'google')
    expect(google).toMatchObject({ score: 60, flag: 'orange' })
    expect(google?.salida).toBeUndefined()
    const small = QUIZ_QUESTIONS[3].options.find((option) => option.value === 'menos_20')
    expect(small).toMatchObject({ score: 0, flag: 'red' })
    for (const question of QUIZ_QUESTIONS) {
      expect(question.options.length).toBeGreaterThanOrEqual(4)
      expect(question.options.length).toBeLessThanOrEqual(4)
      for (const option of question.options) {
        expect(option.value.length).toBeGreaterThan(0)
        expect(option.label.length).toBeGreaterThan(0)
        expect(option.score).toBeGreaterThanOrEqual(0)
        expect(option.score).toBeLessThanOrEqual(100)
      }
    }
    expect(PESOS).toEqual({
      entorno: 20,
      ia_confidencial: 30,
      normativa_brechas: 20,
      empleados: 20,
      urgencia: 10,
    })
    expect(Object.values(PESOS).reduce((sum, value) => sum + value, 0)).toBe(100)
  })

  it('AC-035-12 — puntuación de exposición y prioridad', () => {
    const result = calcular(ANSWERS)
    expect(result.score).toBe(98)
    expect(result.encaja).toBe(true)
    expect(result.conFecha).toBe(true)
    expect(result.prioridad).toBe('alta')
    expect(result.nivel).toBe('critico')
    expect(result.redFlags).toBe(0)
    expect(result.orangeFlags).toBe(0)
    expect(result.hasDisqualifier).toBe(false)
    expect(result.disqualifyReason).toBe('')
    expect(result).not.toHaveProperty('coste')
    expect(result).not.toHaveProperty('horasAnio')
  })

  it('AC-035-13 — Google Workspace se permite y la baja intención no pasa', () => {
    expect(isQualified(40)).toBe(true)
    expect(isQualified(39)).toBe(false)
    const google = calcular({
      entorno: 'google',
      ia_confidencial: 'sin_controles',
      normativa_brechas: 'exigencia_normativa',
      empleados: '50_150',
      urgencia: 'cuanto-antes',
    })
    expect(google.score).toBe(92)
    expect(google.encaja).toBe(true)
    expect(google.nivel).toBe('critico')
    expect(google.prioridad).toBe('normal')

    const lowIntent = calcular({
      entorno: 'm365',
      ia_confidencial: 'controlado',
      normativa_brechas: 'preventivo',
      empleados: '20_50',
      urgencia: 'mirando',
    })
    expect(lowIntent.score).toBe(38)
    expect(lowIntent.orangeFlags).toBe(3)
    expect(lowIntent.encaja).toBe(false)
    expect(lowIntent.nivel).toBe('no_encaja')
    expect(lowIntent.conFecha).toBe(false)
    expect(lowIntent.prioridad).toBe('normal')
  })

  it('AC-035-14 — topes por banderas y exclusiones de entorno/tamaño', () => {
    expect(applyScoreCaps(95, 0)).toBe(95)
    expect(applyScoreCaps(95, 1)).toBe(38)
    expect(applyScoreCaps(95, 2)).toBe(20)
    expect(applyScoreCaps(95, 0, 2)).toBe(38)

    const small = calcular({
      entorno: 'm365',
      ia_confidencial: 'sin_controles',
      normativa_brechas: 'exigencia_normativa',
      empleados: 'menos_20',
      urgencia: 'cuanto-antes',
    })
    expect(small.score).toBe(38)
    expect(small.encaja).toBe(false)
    expect(small.hasDisqualifier).toBe(true)
    expect(small.disqualifyReason).toBe('menos_20_empleados')

    const other = calcular({
      entorno: 'otro',
      ia_confidencial: 'sin_controles',
      normativa_brechas: 'exigencia_normativa',
      empleados: '50_150',
      urgencia: 'cuanto-antes',
    })
    expect(other.score).toBe(38)
    expect(other.encaja).toBe(false)
    expect(other.disqualifyReason).toBe('entorno_no_soportado')
  })

  it('AC-035-15 — el payload del quiz mantiene los nombres actuales', () => {
    const payload = buildQuizPayload({
      answers: ANSWERS,
      contact: CONTACT,
      attribution: ATTRIBUTION,
      metaCookies: { fbp: 'fbp-1', fbc: 'fbc-1' },
      eventSourceUrl: 'https://www.rexi-ai.com/quiz',
    })
    expect(Object.keys(payload).sort()).toEqual(
      [
        'answers',
        'con_fecha',
        'disqualify_reason',
        'email',
        'empresa',
        'encaja',
        'entorno_otro',
        'event_source_url',
        'fbc',
        'fbclid',
        'fbp',
        'landing_url',
        'locale',
        'nivel',
        'nombre',
        'prioridad',
        'query_params',
        'rol',
        'score',
        'tags',
        'telefono',
        'utm_campaign',
        'utm_content',
        'utm_medium',
        'utm_source',
        'utm_term',
      ].sort()
    )
    expect(payload.nombre).toBe('Marta Ruiz')
    expect(payload.empresa).toBe('Norte SA')
    expect(payload.email).toBe('marta@norte.es')
    expect(payload.telefono).toBe('+34 611222333')
    expect(payload.score).toBe(98)
    expect(payload.nivel).toBe('critico')
    expect(payload.encaja).toBe(true)
    expect(payload.rol).toBe('')
    expect(payload.entorno_otro).toBe('')
    expect(payload.disqualify_reason).toBe('')
    expect(payload.con_fecha).toBe(true)
    expect(payload.prioridad).toBe('alta')
    expect(payload.locale).toBe('es')
    expect(payload.utm_source).toBe('meta')
    expect(payload.utm_medium).toBe('cpc')
    expect(payload.utm_campaign).toBe('enero')
    expect(payload.utm_content).toBe('ad1')
    expect(payload.utm_term).toBe('ciberseguridad')
    expect(payload.fbclid).toBe('click-1')
    expect(payload.landing_url).toBe(ATTRIBUTION.landing_url)
    expect(payload.query_params).toBe('?utm_source=meta')
    expect(payload.fbp).toBe('fbp-1')
    expect(payload.fbc).toBe('fbc-1')
    expect(payload.event_source_url).toBe('https://www.rexi-ai.com/quiz')
    expect(payload).not.toHaveProperty('coste_oportunidad')
    expect(payload).not.toHaveProperty('horas_anuales')
    expect(payload).not.toHaveProperty('dias_laborables_anuales')
    const answers = payload.answers as Record<string, string>
    expect(answers).toEqual(ANSWERS)
    for (const forbidden of [
      'name',
      'phone',
      'company',
      'sector',
      'volumen',
      'tiempo',
      'equipo',
      'horas_manuales',
      'coste_anual',
      'coste_hora',
      'descartado',
      'source',
    ]) {
      expect(payload).not.toHaveProperty(forbidden)
      expect(answers).not.toHaveProperty(forbidden)
    }
  })

  it('AC-035-16 — el payload y el no-encaja pasan la validación del servidor', () => {
    const payload = buildQuizPayload({
      answers: ANSWERS,
      contact: CONTACT,
      attribution: ATTRIBUTION,
      metaCookies: { fbp: 'fbp-1', fbc: 'fbc-1' },
      eventSourceUrl: 'https://www.rexi-ai.com/quiz',
    })
    expect(parseQuizSubmit(payload)).toMatchObject({
      nombre: 'Marta Ruiz',
      email: 'marta@norte.es',
      score: 98,
      encaja: true,
      answers: { entorno: 'm365', ia_confidencial: 'sin_controles' },
    })

    const noEncaja = buildNoEncajaPayload({
      nombre: 'Marta Ruiz',
      email: 'marta@norte.es',
      mensaje: 'Quiero revisar mi caso',
      score: 38,
      answers: {
        ...ANSWERS,
        entorno: 'otro',
      },
      attribution: ATTRIBUTION,
      eventSourceUrl: 'https://www.rexi-ai.com/resultado',
    })
    expect(parseNoEncajaSubmit(noEncaja)).toMatchObject({
      nombre: 'Marta Ruiz',
      email: 'marta@norte.es',
      mensaje: 'Quiero revisar mi caso',
      disqualifyReason: 'entorno_no_soportado',
      utmSource: 'meta',
      utmCampaign: 'enero',
      eventSourceUrl: 'https://www.rexi-ai.com/resultado',
    })
    expect(
      parseNoEncajaSubmit(
        buildNoEncajaPayload({
          nombre: 'Marta Ruiz',
          email: 'marta@norte.es',
          mensaje: '',
          answers: ANSWERS,
        })
      )
    ).toBeNull()

    const tags = payload.tags as string[]
    expect(tags).toEqual(
      expect.arrayContaining([
        'encaja',
        'nivel_critico',
        'entorno-m365',
        'exposicion-sin_controles',
        'catalizador-exigencia_normativa',
        'equipo-50_150',
        'urgencia-3-meses',
        'prioridad-alta',
        'paid-meta',
      ])
    )
    expect(tags.some((tag) => tag.startsWith('sector-'))).toBe(false)
    expect(tags.some((tag) => tag.startsWith('entorno_'))).toBe(false)
    expect(tags.some((tag) => tag.startsWith('empleados_'))).toBe(false)

    const noFecha = buildQuizPayload({
      answers: { ...ANSWERS, urgencia: 'mirando' },
      contact: CONTACT,
      attribution: { ...ATTRIBUTION, utm_source: '' },
    })
    const noFechaTags = noFecha.tags as string[]
    expect(noFechaTags).toContain('sin-fecha')
    expect(noFechaTags).toContain('origen-organico')
    expect(noFechaTags).not.toContain('prioridad-alta')
  })
})
