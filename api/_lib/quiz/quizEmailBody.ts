import { renderHtml, renderText, type BodyLine } from '../../../src/domain/emailHtml.js'

import type { NoEncajaSubmitPayload, QuizSubmitPayload } from './parseQuizSubmit.js'

export interface RenderedEmail {
  subject: string
  text: string
  html: string
}

function formatAnswers(answers: Record<string, string>): string {
  const entries = Object.entries(answers)
  return entries.length > 0 ? entries.map(([k, v]) => `${k}=${v}`).join(', ') : '(sin respuestas)'
}

function optionalLine(label: string, value: string): BodyLine[] {
  return value ? [{ label, value }] : []
}

function buildQuizSubject(lead: QuizSubmitPayload): string {
  const status = lead.encaja ? 'CUALIFICADO' : 'No encaja'
  const org = lead.empresa ? ` · ${lead.empresa}` : ''
  return `[RexiAI Quiz] ${status} (${lead.score}/100) — ${lead.nombre}${org}`
}

export function buildQuizOperatorEmail(lead: QuizSubmitPayload): RenderedEmail {
  const lines: BodyLine[] = [
    { label: 'Nombre', value: lead.nombre },
    ...optionalLine('Empresa', lead.empresa),
    { label: 'Email', value: lead.email },
    ...optionalLine('Teléfono', lead.telefono),
    ...optionalLine('Rol', lead.rol),
    {
      label: 'Resultado',
      value: `${lead.encaja ? 'Encaja' : 'No encaja'} · ${lead.score}/100 (${lead.nivel || 'n/a'})`,
    },
    {
      label: 'Impacto estimado',
      value: `${lead.horasAnuales} h/año (${lead.diasLaborablesAnuales} días laborables)`,
    },
    ...optionalLine('Motivo descarte', lead.disqualifyReason),
    ...optionalLine('Entorno (otro)', lead.entornoOtro),
    { label: 'Respuestas', value: formatAnswers(lead.answers) },
    ...optionalLine(
      'UTM Source / Campaign',
      [lead.utmSource, lead.utmCampaign].filter(Boolean).join(' / ')
    ),
    ...optionalLine('URL origen', lead.eventSourceUrl),
  ]
  return { subject: buildQuizSubject(lead), text: renderText(lines), html: renderHtml(lines) }
}

export function buildNoEncajaOperatorEmail(lead: NoEncajaSubmitPayload): RenderedEmail {
  const lines: BodyLine[] = [
    { label: 'Nombre', value: lead.nombre },
    { label: 'Email', value: lead.email },
    { label: 'Mensaje', value: lead.mensaje },
    { label: 'Score previo', value: `${lead.score}/100` },
    ...optionalLine('Motivo descarte', lead.disqualifyReason),
    ...optionalLine('Entorno (otro)', lead.entornoOtro),
    { label: 'Respuestas', value: formatAnswers(lead.answers) },
    ...optionalLine(
      'UTM Source / Campaign',
      [lead.utmSource, lead.utmCampaign].filter(Boolean).join(' / ')
    ),
    ...optionalLine('URL origen', lead.eventSourceUrl),
  ]
  return {
    subject: `[RexiAI Quiz · Consulta No-Encaja] ${lead.nombre}`,
    text: renderText(lines),
    html: renderHtml(lines),
  }
}
