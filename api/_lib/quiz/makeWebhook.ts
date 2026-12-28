import { createHash } from 'node:crypto'

import type { QuizSubmitPayload } from './parseQuizSubmit.js'

const MAKE_TIMEOUT_MS = 4000
export const MAKE_SCHEMA_VERSION = 1
export const MAKE_EVENT_TYPE = 'quiz.completed'
export const MAKE_BRAND = 'rexiai'

function readEnv(key: string): string {
  const val = process.env[key]
  return typeof val === 'string' ? val.trim() : ''
}

export function readMakeWebhookUrl(): string {
  return readEnv('MAKE_QUIZ_WEBHOOK_URL')
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function num(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0
}

function bool(value: unknown): boolean {
  return value === true
}

function stringList(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string')
}

function stringRecord(value: unknown): Record<string, string> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const out: Record<string, string> = {}
  for (const [key, item] of Object.entries(value as Record<string, unknown>)) {
    if (typeof item === 'string') out[key] = item
  }
  return out
}

/**
 * Stable, versioned envelope for the shared Make boundary. `brand` is the
 * explicit discriminator (never infer a brand from the shape of business
 * fields). The digest is deterministic for the same normalised submission and
 * seeds idempotent downstream effects (Meta event_id and CRM dedupe keys).
 */
export function buildMakePayload(lead: QuizSubmitPayload): Record<string, unknown> {
  const safe = (lead ?? {}) as Partial<QuizSubmitPayload>
  const fields: Record<string, unknown> = {
    nombre: text(safe.nombre),
    empresa: text(safe.empresa),
    email: text(safe.email),
    telefono: text(safe.telefono),
    rol: text(safe.rol),
    answers: stringRecord(safe.answers),
    score: num(safe.score),
    nivel: text(safe.nivel),
    encaja: bool(safe.encaja),
    horas_anuales: num(safe.horasAnuales),
    dias_laborables_anuales: num(safe.diasLaborablesAnuales),
    coste_oportunidad: num(safe.costeOportunidad),
    disqualify_reason: text(safe.disqualifyReason),
    entorno_otro: text(safe.entornoOtro),
    tags: stringList(safe.tags),
    locale: safe.locale === 'en' ? 'en' : 'es',
    utm_source: text(safe.utmSource),
    utm_medium: text(safe.utmMedium),
    utm_campaign: text(safe.utmCampaign),
    fbclid: text(safe.fbclid),
    fbp: text(safe.fbp),
    fbc: text(safe.fbc),
    event_source_url: text(safe.eventSourceUrl),
  }
  const digest = createHash('sha256').update(JSON.stringify(fields)).digest('hex').slice(0, 32)
  return {
    schema_version: MAKE_SCHEMA_VERSION,
    event_type: MAKE_EVENT_TYPE,
    brand: MAKE_BRAND,
    event_id: `rzq_${digest}`,
    ...fields,
  }
}

function timeoutSignal(): AbortSignal | undefined {
  if (typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function') {
    return AbortSignal.timeout(MAKE_TIMEOUT_MS)
  }
  return undefined
}

function buildMakeInit(payload: Record<string, unknown>): RequestInit {
  const signal = timeoutSignal()
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    ...(signal ? { signal } : {}),
  }
}

export async function sendQuizLeadToMake(
  lead: QuizSubmitPayload,
  fetchImpl: typeof fetch = fetch
): Promise<boolean> {
  const url = readMakeWebhookUrl()
  if (!url) return false
  try {
    const response = await fetchImpl(url, buildMakeInit(buildMakePayload(lead)))
    return response.ok
  } catch {
    return false
  }
}
