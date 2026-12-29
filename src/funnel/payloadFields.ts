import type { AttributionData } from '../domain/quizAttributionStore'
import type { MetaCookies } from '../domain/quizMetaEvents'

import type { FunnelAnswers } from './quizQuestions'
import type { FunnelScore } from './quizScoring'

export function emptyAttribution(): AttributionData {
  return {
    utm_source: '',
    utm_medium: '',
    utm_campaign: '',
    utm_content: '',
    utm_term: '',
    fbclid: '',
    landing_url: '',
    query_params: '',
  }
}

export function contactFields(contact: {
  readonly nombre: string
  readonly empresa?: string
  readonly email: string
  readonly telefono: string
}): Record<string, unknown> {
  return {
    nombre: contact.nombre,
    empresa: contact.empresa ?? '',
    email: contact.email,
    telefono: contact.telefono,
  }
}

export function answerFields(answers: FunnelAnswers): Record<string, string> {
  return {
    entorno: '',
    ia_confidencial: '',
    normativa_brechas: '',
    horas_manuales: '',
    empleados: '',
    sector: answers.sector,
    volumen: answers.volumen,
    tiempo: answers.tiempo,
    equipo: answers.equipo,
    urgencia: answers.urgencia,
  }
}

export function metricFields(resultado: FunnelScore): Record<string, unknown> {
  return {
    score: resultado.score,
    nivel: resultado.nivel,
    encaja: resultado.encaja,
    horas_anuales: resultado.horasAnio,
    dias_laborables_anuales: resultado.diasLaborables,
    coste_oportunidad: resultado.coste,
  }
}

export function attributionFields(
  attribution: AttributionData,
  meta: MetaCookies,
  eventSourceUrl: string
): Record<string, unknown> {
  return {
    utm_source: attribution.utm_source,
    utm_medium: attribution.utm_medium,
    utm_campaign: attribution.utm_campaign,
    utm_content: attribution.utm_content,
    utm_term: attribution.utm_term,
    fbclid: attribution.fbclid,
    landing_url: attribution.landing_url,
    query_params: attribution.query_params,
    fbp: meta.fbp,
    fbc: meta.fbc,
    event_source_url: eventSourceUrl,
  }
}
