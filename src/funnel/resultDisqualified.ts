import { createIdempotencyKey } from '../domain/idempotencyKey'
import { readAttribution } from '../domain/quizAttributionStore'
import { postWebhook } from '../domain/quizWebhook'

import { WEBHOOK_URL_NOENCAJA } from './config'
import { byId, setHidden, setText } from './dom'
import { isLocalMode, recordLocalPayload } from './local'
import { buildNoEncajaPayload } from './quizPayload'
import { RESULT_CONTENT } from './resultContent'
import type { FunnelStoredResult } from './storage'

export interface DisqualifiedOptions {
  readonly fetchImpl?: typeof fetch
}

interface DisqualifiedState {
  attempting: boolean
  sent: boolean
}

interface DisqualifiedContext {
  readonly result: FunnelStoredResult
  readonly options: DisqualifiedOptions
  readonly state: DisqualifiedState
}

function showConfirmation(): void {
  setHidden(byId('noencaja-confirmacion'), false)
  setHidden(byId('noencaja-submit'), true)
  byId<HTMLTextAreaElement>('noencaja-mensaje')?.setAttribute('readonly', 'true')
  setText(byId('noencaja-error'), '')
}

function noEncajaPayload(result: FunnelStoredResult, message: string): Record<string, unknown> {
  return buildNoEncajaPayload({
    nombre: result.name?.trim() ?? '',
    email: result.email,
    mensaje: message,
    score: result.score,
    answers: result.answers,
    attribution: readAttribution(),
    eventSourceUrl: window.location.href,
  })
}

async function sendDisqualified(ctx: DisqualifiedContext, message: string): Promise<void> {
  const payload = noEncajaPayload(ctx.result, message)
  if (isLocalMode()) {
    recordLocalPayload(payload)
    ctx.state.attempting = false
    ctx.state.sent = true
    showConfirmation()
    return
  }
  const ok = await postWebhook(WEBHOOK_URL_NOENCAJA, payload, {
    idempotencyKey: createIdempotencyKey(),
    fetchImpl: ctx.options.fetchImpl,
  })
  ctx.state.attempting = false
  if (!ok) {
    setText(byId('noencaja-error'), RESULT_CONTENT.errorEnvio)
    return
  }
  ctx.state.sent = true
  showConfirmation()
}

function handleDisqualifiedClick(ctx: DisqualifiedContext): void {
  if (ctx.state.attempting || ctx.state.sent) {
    return
  }
  const message = byId<HTMLTextAreaElement>('noencaja-mensaje')?.value.trim() ?? ''
  if (!message) {
    return
  }
  ctx.state.attempting = true
  void sendDisqualified(ctx, message)
}

export function initDisqualifiedForm(
  result: FunnelStoredResult,
  options: DisqualifiedOptions = {}
): void {
  const ctx: DisqualifiedContext = { result, options, state: { attempting: false, sent: false } }
  byId('noencaja-submit')?.addEventListener('click', () => handleDisqualifiedClick(ctx))
}
