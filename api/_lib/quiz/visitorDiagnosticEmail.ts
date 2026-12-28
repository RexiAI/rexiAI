import { formatEuroAmount } from '../../../src/domain/quizFormat.js'

import type { QuizSubmitPayload } from './parseQuizSubmit.js'
import type { RenderedEmail } from './quizEmailBody.js'
import { readCompanyReplyEmail } from './resendEmail.js'
import type { VisitorCopy } from './visitorDiagnosticCopy.js'
import { renderVisitorHtml } from './visitorDiagnosticHtml.js'
import {
  normalizeLocale,
  resolveLevelLabel,
  resolveVisitorCopy,
  sanitizeInline,
} from './visitorDiagnosticLocale.js'
import type { VisitorEmailModel } from './visitorDiagnosticModel.js'
import { renderVisitorText } from './visitorDiagnosticText.js'

type ReasonKey = 'menos_20_empleados' | 'entorno_sin_especificar' | 'default'

function safeNumber(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function buildSubject(copy: VisitorCopy, name: string): string {
  const base = name ? `${copy.subjectPrefix}: ${name}` : copy.subjectPrefix
  const cleaned = sanitizeInline(base)
  return cleaned.length > 120 ? cleaned.slice(0, 120).trim() : cleaned
}

function reasonKey(value: string): ReasonKey {
  if (value === 'menos_20_empleados') return 'menos_20_empleados'
  if (value === 'entorno_sin_especificar') return 'entorno_sin_especificar'
  return 'default'
}

function readingFor(lead: QuizSubmitPayload, copy: VisitorCopy, name: string): string {
  if (lead.encaja) {
    const score = safeNumber(lead.score)
    if (score >= 80) return copy.qualified.critical(name)
    if (score >= 60) return copy.qualified.high(name)
    return copy.qualified.medium(name)
  }
  const text = copy.reasons[reasonKey(lead.disqualifyReason)]
  return `${text.heading}. ${text.body}`
}

function buildModel(lead: QuizSubmitPayload): VisitorEmailModel {
  const locale = normalizeLocale(lead.locale)
  const copy = resolveVisitorCopy(locale)
  const name = sanitizeInline(lead.nombre)
  const score = safeNumber(lead.score)
  const cost = safeNumber(lead.costeOportunidad)
  return {
    copy,
    locale,
    name,
    levelLabel: resolveLevelLabel(lead.nivel, locale),
    score,
    cost,
    hours: safeNumber(lead.horasAnuales),
    days: safeNumber(lead.diasLaborablesAnuales),
    scoreText: `${score}/100`,
    costText: formatEuroAmount(cost),
    reading: readingFor(lead, copy, name),
    subject: buildSubject(copy, name),
    preheader: copy.preheader(name),
  }
}

export function buildVisitorDiagnosticEmail(lead: QuizSubmitPayload): RenderedEmail {
  const model = buildModel(lead)
  return {
    subject: model.subject,
    preheader: model.preheader,
    text: renderVisitorText(model),
    html: renderVisitorHtml(model),
    replyTo: readCompanyReplyEmail(),
  }
}
