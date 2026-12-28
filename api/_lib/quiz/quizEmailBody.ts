import { escapeHtml } from '../../../src/domain/emailHtml.js'
import { formatEuroAmount } from '../../../src/domain/quizFormat.js'
import { QUIZ_QUESTIONS_PART_A } from '../../../src/domain/quizQuestionsDataA.js'
import { QUIZ_QUESTIONS_PART_B, ROL_OPTIONS } from '../../../src/domain/quizQuestionsDataB.js'

import type { NoEncajaSubmitPayload, QuizSubmitPayload } from './parseQuizSubmit.js'

export interface RenderedEmail {
  subject: string
  text: string
  html: string
  preheader?: string
  replyTo?: string
}

export const QUESTION_LABELS: Record<string, string> = {
  entorno: 'Entorno',
  ia_confidencial: 'Uso de IA pública',
  normativa_brechas: 'Presión normativa',
  horas_manuales: 'Horas manuales/semana',
  empleados: 'Tamaño empresa',
}

const ALL_QUESTIONS = [...QUIZ_QUESTIONS_PART_A, ...QUIZ_QUESTIONS_PART_B]

function str(value: string | undefined, fallback: string): string {
  return value && value.trim() ? value.trim() : fallback
}

function toLinesHtml(lines: string[]): string {
  return lines.map((line) => `<p>${escapeHtml(line)}</p>`).join('\n')
}

function optionLabel(questionId: string, value: string): string {
  const question = ALL_QUESTIONS.find((q) => q.id === questionId)
  const option = question?.options.find((o) => o.value === value)
  return option ? option.label : value
}

function rolLabel(value: string): string {
  const match = ROL_OPTIONS.find((o) => o.value === value)
  return match ? match.label : str(value, 'No indicado')
}

function formatAnswerLines(answers: Record<string, string>): string[] {
  const entries = Object.entries(answers)
  if (entries.length === 0) return []
  return [
    'Respuestas:',
    ...entries.map(([k, v]) => `• ${QUESTION_LABELS[k] ?? k}: ${optionLabel(k, v)}`),
  ]
}

function formatEntorno(lead: QuizSubmitPayload): string {
  const base = lead.answers.entorno ? optionLabel('entorno', lead.answers.entorno) : 'N/A'
  return lead.entornoOtro ? `${base} (${lead.entornoOtro})` : base
}

function buildQuizSubject(lead: QuizSubmitPayload): string {
  const status = lead.encaja ? 'CUALIFICADO' : 'No encaja'
  const org = str(lead.empresa, 'Sin empresa')
  return `[RexiAI Quiz] ${status} (${lead.score}/100) — ${lead.nombre} (${org})`
}

function buildAttributionLines(utmSource: string, utmCampaign: string, url: string): string[] {
  const utm = `${str(utmSource, 'directo')} / ${str(utmCampaign, '-')}`
  const lines = [`UTM: ${utm}`]
  if (url) lines.push(`URL origen: ${url}`)
  return lines
}

function formatImpactLine(lead: QuizSubmitPayload): string {
  const cost = lead.costeOportunidad > 0 ? ` · ${formatEuroAmount(lead.costeOportunidad)}/año` : ''
  return `Impacto estimado: ${lead.horasAnuales} h/año (${lead.diasLaborablesAnuales} días laborables)${cost}`
}

function buildQuizSummaryLines(lead: QuizSubmitPayload): string[] {
  const nivel = str(lead.nivel, 'desconocido').toUpperCase()
  const tags = lead.tags.join(', ') || '-'
  const lines = [
    `Nuevo lead de diagnóstico RexiAI (${nivel})`,
    `Nombre: ${lead.nombre} | Empresa: ${str(lead.empresa, 'Sin empresa')}`,
    `Email: ${lead.email} | Teléfono: ${str(lead.telefono, 'No indicado')}`,
    `Rol: ${rolLabel(lead.rol)}`,
    `Score: ${lead.score}/100 | Encaja: ${lead.encaja ? 'Sí' : 'No'}`,
    formatImpactLine(lead),
    `Entorno: ${formatEntorno(lead)}`,
    `Tags: ${tags}`,
    ...buildAttributionLines(lead.utmSource, lead.utmCampaign, lead.eventSourceUrl),
  ]
  if (lead.disqualifyReason) lines.push(`Motivo descarte: ${lead.disqualifyReason}`)
  return [...lines, ...formatAnswerLines(lead.answers)]
}

export function buildQuizOperatorEmail(lead: QuizSubmitPayload): RenderedEmail {
  const lines = buildQuizSummaryLines(lead)
  return {
    subject: buildQuizSubject(lead),
    text: lines.join('\n'),
    html: toLinesHtml(lines),
    replyTo: lead.email || undefined,
  }
}

export function buildNoEncajaOperatorEmail(lead: NoEncajaSubmitPayload): RenderedEmail {
  const motivo = lead.disqualifyReason ? ` | Motivo: ${lead.disqualifyReason}` : ''
  const lines = [
    'Consulta desde rama no-encaja de RexiAI',
    `Nombre: ${lead.nombre} | Email: ${lead.email}`,
    `Score previo: ${lead.score}/100${motivo}`,
    `Mensaje: ${lead.mensaje}`,
    ...buildAttributionLines(lead.utmSource, lead.utmCampaign, lead.eventSourceUrl),
    ...formatAnswerLines(lead.answers),
  ]
  if (lead.entornoOtro) lines.push(`Entorno (otro): ${lead.entornoOtro}`)
  return {
    subject: `[RexiAI No-Encaja] Consulta de ${lead.nombre}`,
    text: lines.join('\n'),
    html: toLinesHtml(lines),
    replyTo: lead.email || undefined,
  }
}
