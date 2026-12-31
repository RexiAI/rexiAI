import { readFileSync } from 'node:fs'
import path from 'node:path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { parseQuizSubmit } from '../../api/_lib/quiz/parseQuizSubmit'
import { buildQuizOperatorEmail } from '../../api/_lib/quiz/quizEmailBody'
import { buildVisitorDiagnosticEmail } from '../../api/_lib/quiz/visitorDiagnosticEmail'
import { saveCookieConsent } from '../domain/cookieConsent'
import { buildQuizPayload } from '../funnel/quizPayload'
import { PESOS, QUIZ_QUESTIONS, type FunnelAnswers } from '../funnel/quizQuestions'
import { applyScoreCaps, calcular, isQualified } from '../funnel/quizScoring'
import { initResultadoPage } from '../funnel/resultadoPage'

import {
  bodyText,
  loadHtmlBody,
  mockCal,
  resetFunnelGlobals,
  seedFunnelResult,
  setWindowLocation,
  textById,
} from './funnelTestKit'

const ANSWERS: FunnelAnswers = {
  entorno: 'm365',
  ia_confidencial: 'sin_controles',
  normativa_brechas: 'exigencia_normativa',
  empleados: '50_150',
  urgencia: '3-meses',
}

const CONTACT = {
  nombre: 'Marta Ruiz',
  empresa: 'Norte SA',
  email: 'marta@norte.es',
  telefono: '+34 611222333',
}

function payloadFor(overrides: Partial<FunnelAnswers> = {}) {
  return buildQuizPayload({ answers: { ...ANSWERS, ...overrides }, contact: CONTACT })
}

describe('AC-036 — quiz de ciberseguridad de RexiAI', () => {
  beforeEach(() => {
    resetFunnelGlobals()
    saveCookieConsent('accepted')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    resetFunnelGlobals()
  })

  it('AC-036-01 — cinco preguntas de ciberseguridad y filtro de entorno', () => {
    expect(QUIZ_QUESTIONS.map((question) => question.id)).toEqual([
      'entorno',
      'ia_confidencial',
      'normativa_brechas',
      'empleados',
      'urgencia',
    ])
    expect(PESOS).toEqual({
      entorno: 20,
      ia_confidencial: 30,
      normativa_brechas: 20,
      empleados: 20,
      urgencia: 10,
    })
    const environment = QUIZ_QUESTIONS[0].options
    expect(environment.map((option) => option.value)).toEqual(['m365', 'mixto', 'google', 'otro'])
    expect(environment.find((option) => option.value === 'google')).toMatchObject({
      score: 60,
      flag: 'orange',
    })
    expect(environment.find((option) => option.value === 'otro')).toMatchObject({
      score: 0,
      flag: 'red',
      salida: true,
    })
    expect(QUIZ_QUESTIONS[3].options.find((option) => option.value === 'menos_20')).toMatchObject({
      score: 0,
      flag: 'red',
    })
  })

  it('AC-036-02 — Google Workspace puede cualificar y las exclusiones no pasan el corte', () => {
    const m365 = calcular(ANSWERS)
    expect(m365.score).toBe(98)
    expect(m365.encaja).toBe(true)
    expect(m365.prioridad).toBe('alta')

    const google = calcular({ ...ANSWERS, entorno: 'google' })
    expect(google.score).toBe(90)
    expect(google.encaja).toBe(true)
    expect(google.prioridad).toBe('normal')

    const other = calcular({ ...ANSWERS, entorno: 'otro' })
    expect(other.encaja).toBe(false)
    expect(other.score).toBe(38)
    expect(other.disqualifyReason).toBe('entorno_no_soportado')

    const small = calcular({ ...ANSWERS, empleados: 'menos_20' })
    expect(small.encaja).toBe(false)
    expect(small.score).toBe(38)
    expect(small.disqualifyReason).toBe('menos_20_empleados')

    const lowIntent = calcular({
      entorno: 'm365',
      ia_confidencial: 'controlado',
      normativa_brechas: 'preventivo',
      empleados: '20_50',
      urgencia: 'mirando',
    })
    expect(lowIntent.orangeFlags).toBe(3)
    expect(lowIntent.score).toBe(38)
    expect(lowIntent.encaja).toBe(false)
    expect(isQualified(40)).toBe(true)
    expect(isQualified(39)).toBe(false)
    expect(applyScoreCaps(95, 1)).toBe(38)
    expect(applyScoreCaps(95, 0, 2)).toBe(38)
  })

  it('AC-036-03 — payload con claves de ciberseguridad, tags y sin métricas de coste', () => {
    const payload = payloadFor()
    expect(payload.answers).toEqual(ANSWERS)
    expect(payload.score).toBe(98)
    expect(payload.encaja).toBe(true)
    expect(payload.disqualify_reason).toBe('')
    expect(payload).not.toHaveProperty('coste_oportunidad')
    expect(payload).not.toHaveProperty('horas_anuales')
    expect(payload).not.toHaveProperty('dias_laborables_anuales')
    const tags = payload.tags as string[]
    expect(tags).toEqual(
      expect.arrayContaining([
        'entorno-m365',
        'exposicion-sin_controles',
        'catalizador-exigencia_normativa',
        'equipo-50_150',
        'urgencia-3-meses',
        'prioridad-alta',
      ])
    )
    expect(
      parseQuizSubmit({
        ...payload,
      })
    ).toMatchObject({ score: 98, encaja: true, answers: { entorno: 'm365' } })
  })

  it('AC-036-04 — copy nuevo, resultado de exposición y sin rol', async () => {
    const quizHtml = readFileSync(path.resolve(process.cwd(), 'quiz.html'), 'utf8')
    const resultHtml = readFileSync(path.resolve(process.cwd(), 'resultado.html'), 'utf8')
    expect(quizHtml).toContain('Descubre qué exposición tienen tus datos')
    expect(quizHtml).toContain('Microsoft 365 o Google Workspace')
    expect(quizHtml).toContain('Calculamos tu nivel de exposición')
    expect(quizHtml).not.toContain('€')
    expect(quizHtml).not.toContain('horas')
    expect(quizHtml).not.toContain('coste anual')
    expect(quizHtml).not.toContain('quiz-rol')
    expect(quizHtml).toContain(
      'Este diagnóstico está especializado en Microsoft 365 y Google Workspace'
    )
    expect(resultHtml).toContain('Tu situación actual no encaja en este diagnóstico automático')
    expect(resultHtml).not.toContain('costeTotal')

    setWindowLocation('https://www.rexi-ai.com/resultado')
    loadHtmlBody('resultado.html')
    vi.stubGlobal('fbq', vi.fn())
    const cal = mockCal()
    seedFunnelResult()
    const configFetchImpl = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ country: 'ES', calendarUrlDefault: null, calendarUrlsByCountry: {} }),
    }) as unknown as typeof fetch
    initResultadoPage({
      navigate: vi.fn(),
      fetchImpl: vi.fn() as unknown as typeof fetch,
      configFetchImpl,
    })
    await new Promise((r) => setTimeout(r, 0))
    expect(textById('resultado-figura')).toContain('98/100')
    expect(textById('resultado-figura')).toContain('Exposición crítica')
    expect(bodyText()).not.toContain('€')
    expect(cal.calls.some((call) => call[0] === 'inline')).toBe(true)
  })

  it('AC-036-05 — emails de visitante y operador sin coste/horas y con entorno', () => {
    const visitor = buildVisitorDiagnosticEmail(parseQuizSubmit(payloadFor())!)
    const bodies = `${visitor.text}\n${visitor.html}`
    expect(visitor.text).toContain('98/100')
    expect(visitor.text).toContain('Riesgo crítico')
    expect(bodies).not.toMatch(/€|COSTE DE OPORTUNIDAD|Horas manuales|Días laborables/)

    const google = buildVisitorDiagnosticEmail(parseQuizSubmit(payloadFor({ entorno: 'google' }))!)
    expect(google.text).toContain('exposición crítica')
    expect(google.text).not.toContain('no estáis en Microsoft 365')

    const other = buildVisitorDiagnosticEmail(parseQuizSubmit(payloadFor({ entorno: 'otro' }))!)
    expect(other.text).toContain(
      'Nuestro diagnóstico se centra en Microsoft 365 y Google Workspace'
    )

    const operator = buildQuizOperatorEmail(parseQuizSubmit(payloadFor())!)
    expect(operator.text).toContain('• Entorno: Microsoft 365')
    expect(operator.text).toContain('• Urgencia: En los próximos 2–3 meses')
    expect(operator.text).not.toContain('Rol:')
    expect(operator.text).not.toContain('Impacto estimado')
  })

  it('AC-036-06 — estructura de build y despliegue conservada', () => {
    const vite = readFileSync(path.resolve(process.cwd(), 'vite.config.ts'), 'utf8')
    expect(vite).toContain("quiz: 'quiz.html'")
    expect(vite).toContain("resultado: 'resultado.html'")
    expect(vite).toContain("gracias: 'gracias.html'")
    const vercel = JSON.parse(readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8'))
    expect(vercel.cleanUrls).toBe(true)
    expect(
      vercel.rewrites.some(
        (r: { source: string; destination: string }) =>
          r.source === '/api/submissions/:id' && r.destination === '/api/submissions?id=:id'
      )
    ).toBe(true)
    expect(
      vercel.rewrites.some(
        (r: { source: string; destination: string }) =>
          r.source === '/api/admin/:path*' && r.destination === '/api/admin?route=:path*'
      )
    ).toBe(true)
  })
})
