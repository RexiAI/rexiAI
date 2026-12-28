import type { RolValue } from './quizQuestions.js'
import type { DisqualifyReason, QuizAnswers, QuizEvaluation } from './quizScoring.js'
import type { QuizContactSummary } from './quizStorage.js'
import type { AttributionData, MetaCookies } from './quizTracking.js'
import type { QuizLocale } from './quizTypes.js'

export const DEFAULT_WEBHOOK_TIMEOUT_MS = 4000

export interface QuizWebhookInput {
  readonly answers: QuizAnswers
  readonly rol: RolValue
  readonly evaluation: QuizEvaluation
  readonly contact: QuizContactSummary
  readonly attribution: AttributionData
  readonly metaCookies: MetaCookies
  readonly eventSourceUrl: string
  readonly locale: QuizLocale
}

export interface NoEncajaWebhookInput {
  readonly nombre: string
  readonly email: string
  readonly mensaje: string
  readonly disqualifyReason: DisqualifyReason
  readonly score: number
  readonly entornoOtro: string
  readonly answers: QuizAnswers
  readonly attribution: AttributionData
  readonly metaCookies: MetaCookies
  readonly eventSourceUrl: string
}

function attributionFields(
  attribution: AttributionData,
  metaCookies: MetaCookies,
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
    fbp: metaCookies.fbp,
    fbc: metaCookies.fbc,
    event_source_url: eventSourceUrl,
  }
}

export function buildQuizWebhookPayload(input: QuizWebhookInput): Record<string, unknown> {
  const { answers, rol, evaluation, contact, attribution, metaCookies, eventSourceUrl, locale } =
    input
  return {
    answers,
    entorno_otro: evaluation.entorno_otro,
    score: evaluation.score,
    nivel: evaluation.nivel,
    encaja: evaluation.encaja,
    horas_anuales: evaluation.horasAnuales,
    dias_laborables_anuales: evaluation.diasLaborablesAnuales,
    coste_oportunidad: evaluation.costeOportunidad,
    disqualify_reason: evaluation.disqualifyReason,
    nombre: contact.nombre,
    empresa: contact.empresa,
    email: contact.email,
    telefono: contact.telefono,
    rol,
    ...attributionFields(attribution, metaCookies, eventSourceUrl),
    tags: evaluation.tags,
    locale,
  }
}

export function buildNoEncajaWebhookPayload(input: NoEncajaWebhookInput): Record<string, unknown> {
  return {
    nombre: input.nombre,
    email: input.email,
    mensaje: input.mensaje,
    disqualify_reason: input.disqualifyReason,
    score: input.score,
    entorno_otro: input.entornoOtro,
    answers: input.answers,
    ...attributionFields(input.attribution, input.metaCookies, input.eventSourceUrl),
  }
}

function createTimeoutSignal(timeoutMs: number): AbortSignal | undefined {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.timeout(timeoutMs)
  }
  return undefined
}

export interface PostWebhookOptions {
  readonly fetchImpl?: typeof fetch
  readonly timeoutMs?: number
}

function buildWebhookRequestInit(payload: Record<string, unknown>, timeoutMs: number): RequestInit {
  const signal = createTimeoutSignal(timeoutMs)
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    ...(signal ? { signal } : {}),
  }
}

function normalizeTargetUrl(url: string | undefined): string {
  return typeof url === 'string' ? url.trim() : ''
}

function resolveWebhookOptions(options?: PostWebhookOptions): {
  fetchImpl: typeof fetch
  timeoutMs: number
} {
  return {
    fetchImpl: options?.fetchImpl ?? fetch,
    timeoutMs: options?.timeoutMs ?? DEFAULT_WEBHOOK_TIMEOUT_MS,
  }
}

export async function postWebhook(
  url: string | undefined,
  payload: Record<string, unknown>,
  options?: PostWebhookOptions
): Promise<boolean> {
  const target = normalizeTargetUrl(url)
  if (!target) {
    return false
  }
  const { fetchImpl, timeoutMs } = resolveWebhookOptions(options)
  try {
    const response = await fetchImpl(target, buildWebhookRequestInit(payload, timeoutMs))
    return response.ok
  } catch {
    return false
  }
}
