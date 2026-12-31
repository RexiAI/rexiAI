import type { AttributionData } from '../domain/quizAttributionStore'
import type { MetaCookies } from '../domain/quizMetaEvents'

import {
  answerFields,
  attributionFields,
  contactFields,
  emptyAttribution,
  metricFields,
} from './payloadFields'
import type { FunnelAnswers } from './quizQuestions'
import { calcular, type FunnelScore } from './quizScoring'

export interface QuizPayloadInput {
  readonly answers: FunnelAnswers
  readonly contact: {
    readonly nombre: string
    readonly empresa?: string
    readonly email: string
    readonly telefono: string
    readonly country?: string
  }
  readonly attribution?: AttributionData
  readonly metaCookies?: MetaCookies
  readonly eventSourceUrl?: string
}

export interface NoEncajaPayloadInput {
  readonly nombre: string
  readonly email: string
  readonly mensaje: string
  readonly score?: number
  readonly answers: FunnelAnswers
  readonly attribution?: AttributionData
  readonly eventSourceUrl?: string
}

export function buildTags(
  resultado: FunnelScore,
  answers: FunnelAnswers,
  utmSource: string
): string[] {
  const tags = [
    resultado.encaja ? 'encaja' : 'no_encaja',
    `nivel_${resultado.nivel}`,
    `entorno-${answers.entorno}`,
    `exposicion-${answers.ia_confidencial}`,
    `catalizador-${answers.normativa_brechas}`,
    `equipo-${answers.empleados}`,
    `urgencia-${answers.urgencia}`,
  ]
  if (!resultado.conFecha) tags.push('sin-fecha')
  if (resultado.prioridad === 'alta') tags.push('prioridad-alta')
  tags.push(utmSource === 'meta' ? 'paid-meta' : `origen-${utmSource || 'organico'}`)
  return tags
}

export function buildQuizPayload(input: QuizPayloadInput): Record<string, unknown> {
  const resultado = calcular(input.answers)
  const attribution = input.attribution ?? emptyAttribution()
  const meta = input.metaCookies ?? { fbp: '', fbc: '' }
  return {
    ...contactFields(input.contact),
    answers: answerFields(input.answers),
    ...metricFields(resultado),
    ...attributionFields(attribution, meta, input.eventSourceUrl ?? ''),
    rol: '',
    entorno_otro: '',
    disqualify_reason: resultado.disqualifyReason,
    con_fecha: resultado.conFecha,
    prioridad: resultado.prioridad,
    tags: buildTags(resultado, input.answers, attribution.utm_source),
    locale: 'es',
  }
}

export function buildNoEncajaPayload(input: NoEncajaPayloadInput): Record<string, unknown> {
  const attribution = input.attribution ?? emptyAttribution()
  const resultado = calcular(input.answers)
  return {
    nombre: input.nombre,
    email: input.email,
    mensaje: input.mensaje,
    disqualify_reason: resultado.disqualifyReason,
    score: input.score ?? resultado.score,
    entorno_otro: '',
    answers: answerFields(input.answers),
    utm_source: attribution.utm_source,
    utm_campaign: attribution.utm_campaign,
    event_source_url: input.eventSourceUrl ?? '',
  }
}
