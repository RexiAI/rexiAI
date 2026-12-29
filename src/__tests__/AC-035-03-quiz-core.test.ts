import { describe, expect, it } from 'vitest'

import { parseNoEncajaSubmit, parseQuizSubmit } from '../../api/_lib/quiz/parseQuizSubmit'
import type { AttributionData } from '../domain/quizAttributionStore'
import { buildNoEncajaPayload, buildQuizPayload } from '../funnel/quizPayload'
import { PESOS, QUIZ_QUESTIONS, type FunnelAnswers } from '../funnel/quizQuestions'
import { applyScoreCaps, calcular, isQualified } from '../funnel/quizScoring'

const ANSWERS: FunnelAnswers = {
  sector: 'servicios',
  volumen: '75-150',
  tiempo: '10-15',
  equipo: '50_150',
  urgencia: '3-meses',
}

const ATTRIBUTION: AttributionData = {
  utm_source: 'meta',
  utm_medium: 'cpc',
  utm_campaign: 'enero',
  utm_content: 'ad1',
  utm_term: 'automatizacion',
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

describe('AC-035 Task 3 — preguntas, puntuación y payload', () => {
  it('AC-035-11 — las cinco preguntas y el filtro B2B', () => {
    expect(QUIZ_QUESTIONS.map((question) => question.id)).toEqual([
      'sector',
      'volumen',
      'tiempo',
      'equipo',
      'urgencia',
    ])
    const first = QUIZ_QUESTIONS[0]
    const last = first.options[first.options.length - 1]
    expect(last.value).toBe('sin-empresa')
    expect(last.salida).toBe(true)
    expect(last.score).toBe(0)
    expect(last.flag).toBe('red')
    for (const question of QUIZ_QUESTIONS) {
      expect(question.options.length).toBeGreaterThanOrEqual(4)
      expect(question.options.length).toBeLessThanOrEqual(5)
      for (const option of question.options) {
        expect(option.value.length).toBeGreaterThan(0)
        expect(option.label.length).toBeGreaterThan(0)
        expect(option.score).toBeGreaterThanOrEqual(0)
        expect(option.score).toBeLessThanOrEqual(100)
      }
    }
    expect(PESOS).toEqual({ sector: 10, volumen: 25, tiempo: 25, equipo: 30, urgencia: 10 })
    expect(Object.values(PESOS).reduce((sum, value) => sum + value, 0)).toBe(100)
  })

  it('AC-035-12 — puntuación y métricas', () => {
    const result = calcular(ANSWERS)
    expect(result.score).toBe(94)
    expect(result.horasAnio).toBe(1056)
    expect(result.diasLaborables).toBe(132)
    expect(result.coste).toBe(52800)
    expect(result.encaja).toBe(true)
    expect(result.conFecha).toBe(true)
    expect(result.prioridad).toBe('alta')
    expect(result.nivel).toBe('critico')
  })

  it('AC-035-13 — frontera del corte de 40', () => {
    expect(isQualified(40)).toBe(true)
    expect(isQualified(39)).toBe(false)
    const result = calcular({
      sector: 'otra',
      volumen: '30-75',
      tiempo: 'menos-5',
      equipo: 'menos_20',
      urgencia: 'mirando',
    })
    expect(result.score).toBe(40)
    expect(result.encaja).toBe(true)
    expect(result.nivel).toBe('medio')
    expect(result.conFecha).toBe(false)
    expect(result.prioridad).toBe('normal')
  })

  it('AC-035-14 — topes por banderas rojas y suelo de coste', () => {
    expect(applyScoreCaps(95, 0)).toBe(95)
    expect(applyScoreCaps(95, 1)).toBe(38)
    expect(applyScoreCaps(95, 2)).toBe(20)

    const lowCost = calcular({
      sector: 'servicios',
      volumen: 'menos-30',
      tiempo: 'menos-5',
      equipo: '50_150',
      urgencia: 'cuanto-antes',
    })
    expect(lowCost.score).toBe(38)
    expect(lowCost.coste).toBe(2400)
    expect(lowCost.encaja).toBe(false)

    const noCap = calcular({
      sector: 'otra',
      volumen: '30-75',
      tiempo: 'menos-5',
      equipo: 'menos_20',
      urgencia: 'mirando',
    })
    expect(noCap.coste).toBe(6000)
    expect(noCap.score).toBe(40)
    expect(noCap.encaja).toBe(true)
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
        'coste_oportunidad',
        'disqualify_reason',
        'dias_laborables_anuales',
        'email',
        'empresa',
        'encaja',
        'entorno_otro',
        'event_source_url',
        'fbc',
        'fbclid',
        'fbp',
        'horas_anuales',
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
    expect(payload.score).toBe(94)
    expect(payload.nivel).toBe('critico')
    expect(payload.encaja).toBe(true)
    expect(payload.horas_anuales).toBe(1056)
    expect(payload.dias_laborables_anuales).toBe(132)
    expect(payload.coste_oportunidad).toBe(52800)
    const answers = payload.answers as Record<string, string>
    for (const legacy of [
      'entorno',
      'ia_confidencial',
      'normativa_brechas',
      'horas_manuales',
      'empleados',
    ]) {
      expect(answers[legacy]).toBe('')
    }
    expect(answers.sector).toBe('servicios')
    expect(answers.volumen).toBe('75-150')
    expect(answers.tiempo).toBe('10-15')
    expect(answers.equipo).toBe('50_150')
    expect(answers.urgencia).toBe('3-meses')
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
    expect(payload.utm_term).toBe('automatizacion')
    expect(payload.fbclid).toBe('click-1')
    expect(payload.landing_url).toBe(ATTRIBUTION.landing_url)
    expect(payload.query_params).toBe('?utm_source=meta')
    expect(payload.fbp).toBe('fbp-1')
    expect(payload.fbc).toBe('fbc-1')
    expect(payload.event_source_url).toBe('https://www.rexi-ai.com/quiz')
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
      score: 94,
      encaja: true,
      answers: { sector: 'servicios' },
    })

    const noEncaja = buildNoEncajaPayload({
      nombre: 'Marta Ruiz',
      email: 'marta@norte.es',
      mensaje: 'Quiero revisar mi caso',
      score: 38,
      answers: ANSWERS,
      attribution: ATTRIBUTION,
      eventSourceUrl: 'https://www.rexi-ai.com/resultado',
    })
    expect(parseNoEncajaSubmit(noEncaja)).toMatchObject({
      nombre: 'Marta Ruiz',
      email: 'marta@norte.es',
      mensaje: 'Quiero revisar mi caso',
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
        'sector-servicios',
        'urgencia-3-meses',
        'prioridad-alta',
        'paid-meta',
      ])
    )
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
