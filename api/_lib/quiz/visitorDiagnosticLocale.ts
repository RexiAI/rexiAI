import type { QuizLocale } from '../../../src/domain/quizTypes.js'

import { VISITOR_COPY, type VisitorCopy } from './visitorDiagnosticCopy.js'

export function normalizeLocale(locale: string | undefined): QuizLocale {
  return locale === 'en' ? 'en' : 'es'
}

export function resolveVisitorCopy(locale: QuizLocale): VisitorCopy {
  return locale === 'en' ? VISITOR_COPY.en : VISITOR_COPY.es
}

const CONTROL_MAX = 31
const DELETE_CHAR = 127

function sanitizeChar(ch: string): string {
  const code = ch.charCodeAt(0)
  return code <= CONTROL_MAX || code === DELETE_CHAR ? ' ' : ch
}

export function sanitizeInline(value: unknown): string {
  if (typeof value !== 'string') return ''
  return Array.from(value, sanitizeChar)
    .join('')
    .replace(/\s+/g, ' ')
    .trim()
}

export function resolveLevelLabel(nivel: unknown, locale: QuizLocale): string {
  const copy = resolveVisitorCopy(locale)
  if (typeof nivel !== 'string' || !nivel) return copy.unknownLevel
  return copy.levelLabels[nivel] ?? copy.unknownLevel
}
