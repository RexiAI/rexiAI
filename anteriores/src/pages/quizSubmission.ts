import { hasMarketingConsent } from '../domain/cookieConsent'
import { createIdempotencyKey } from '../domain/idempotencyKey'
import type { RolValue } from '../domain/quizQuestions'
import { evaluateQuiz, type QuizAnswers } from '../domain/quizScoring'
import { buildStoredQuizResult, saveQuizResult } from '../domain/quizStorage'
import { readAttribution, readMetaCookies } from '../domain/quizTracking'
import type { QuizLocale } from '../domain/quizTypes'
import { formatInternationalPhone, type ContactFormValues } from '../domain/quizValidation'
import { buildQuizWebhookPayload, postWebhook } from '../domain/quizWebhook'

export interface QuizSubmission {
  answers: QuizAnswers
  rol: RolValue
  entornoOtro: string
  contact: ContactFormValues
  webhookUrl?: string
  locale?: QuizLocale
  idempotencyKey?: string
}

export const INITIAL_ANSWERS: QuizAnswers = {
  entorno: '',
  ia_confidencial: '',
  normativa_brechas: '',
  horas_manuales: '',
  empleados: '',
}

export const INITIAL_CONTACT: ContactFormValues = {
  nombre: '',
  empresa: '',
  email: '',
  phonePrefix: '+34',
  phoneNumber: '',
  rol: '',
}

const DEFAULT_QUIZ_WEBHOOK_URL = '/api/quiz-submit'

function resolveWebhookUrl(override?: string): string {
  if (override !== undefined) {
    return override
  }
  return import.meta.env.VITE_QUIZ_WEBHOOK_URL?.trim() || DEFAULT_QUIZ_WEBHOOK_URL
}

export function previewRequiresPhone(
  answers: QuizAnswers,
  rol: RolValue | '',
  entornoOtro: string
): boolean {
  return evaluateQuiz(answers, rol || 'yo', entornoOtro).encaja
}

function currentEventSourceUrl(): string {
  if (typeof window === 'undefined') return ''
  return window.location.href
}

function readConsentMetaCookies() {
  const attribution = readAttribution()
  const metaCookies = hasMarketingConsent()
    ? readMetaCookies(document.cookie || '', attribution.fbclid)
    : { fbp: '', fbc: '' }
  return { attribution, metaCookies }
}

export async function persistAndDispatchQuiz(sub: QuizSubmission): Promise<boolean> {
  const evaluation = evaluateQuiz(sub.answers, sub.rol, sub.entornoOtro)
  const contactSummary = {
    nombre: sub.contact.nombre.trim(),
    empresa: sub.contact.empresa.trim(),
    email: sub.contact.email.trim(),
    telefono: formatInternationalPhone(sub.contact.phonePrefix, sub.contact.phoneNumber),
  }
  saveQuizResult(buildStoredQuizResult(evaluation, sub.answers, sub.rol, contactSummary))
  const { attribution, metaCookies } = readConsentMetaCookies()
  const payload = buildQuizWebhookPayload({
    answers: sub.answers,
    rol: sub.rol,
    evaluation,
    contact: contactSummary,
    attribution,
    metaCookies,
    eventSourceUrl: currentEventSourceUrl(),
    locale: sub.locale === 'en' ? 'en' : 'es',
  })
  const idempotencyKey = sub.idempotencyKey ?? createIdempotencyKey()
  return postWebhook(resolveWebhookUrl(sub.webhookUrl), payload, { idempotencyKey })
}
