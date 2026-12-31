import { createIdempotencyKey } from '../domain/idempotencyKey'
import { readAttribution } from '../domain/quizAttributionStore'
import { postWebhook } from '../domain/quizWebhook'

import { WEBHOOK_URL } from './config'
import { isLocalMode, recordLocalPayload } from './local'
import { getMetaIds, type MetaIds } from './pixel'
import { buildQuizPayload, type QuizPayloadInput } from './quizPayload'
import type { FunnelAnswers } from './quizQuestions'
import { calcular, type FunnelScore } from './quizScoring'
import { saveFunnelResult, type FunnelStoredResult } from './storage'

export interface QuizSubmissionInput {
  readonly answers: FunnelAnswers
  readonly contact: QuizPayloadInput['contact']
  readonly eventSourceUrl: string
}

export interface QuizSubmissionOutcome {
  readonly payload: Record<string, unknown>
  readonly result: FunnelStoredResult
}

function toStoredResult(
  input: QuizSubmissionInput,
  resultado: FunnelScore,
  meta: MetaIds
): FunnelStoredResult {
  return {
    name: input.contact.nombre,
    email: input.contact.email,
    phone: input.contact.telefono,
    company: input.contact.empresa ?? '',
    ...(input.contact.country ? { country: input.contact.country } : {}),
    score: resultado.score,
    encaja: resultado.encaja,
    conFecha: resultado.conFecha,
    hasDisqualifier: resultado.hasDisqualifier,
    redFlags: resultado.redFlags,
    orangeFlags: resultado.orangeFlags,
    fbp: meta.fbp,
    fbc: meta.fbc,
    fbclid: meta.fbclid,
    answers: input.answers,
    nivel: resultado.nivel,
    prioridad: resultado.prioridad,
    disqualifyReason: resultado.disqualifyReason,
  }
}

export function prepareQuizSubmission(input: QuizSubmissionInput): QuizSubmissionOutcome {
  const resultado = calcular(input.answers)
  const meta = getMetaIds()
  const attribution = readAttribution()
  const payload = buildQuizPayload({
    answers: input.answers,
    contact: input.contact,
    attribution,
    metaCookies: { fbp: meta.fbp, fbc: meta.fbc },
    eventSourceUrl: input.eventSourceUrl,
  })
  const result = toStoredResult(input, resultado, meta)
  saveFunnelResult(result)
  return { payload, result }
}

export interface DispatchQuizOptions {
  readonly fetchImpl?: typeof fetch
  readonly idempotencyKey?: string
}

export async function dispatchQuizPayload(
  payload: Record<string, unknown>,
  options: DispatchQuizOptions = {}
): Promise<boolean> {
  if (isLocalMode()) {
    recordLocalPayload(payload)
    return true
  }
  const idempotencyKey = options.idempotencyKey ?? createIdempotencyKey()
  return postWebhook(WEBHOOK_URL, payload, { idempotencyKey, fetchImpl: options.fetchImpl })
}
