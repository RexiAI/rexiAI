import { createIdempotencyKey } from '../domain/idempotencyKey'
import { readAttribution } from '../domain/quizAttributionStore'
import { postWebhook } from '../domain/quizWebhook'

import { WEBHOOK_URL_NOENCAJA } from './config'
import { byId, setHidden, setText } from './dom'
import { isLocalMode, recordLocalPayload } from './local'
import { buildNoEncajaPayload } from './quizPayload'
import { RESULTADO_CONTENT } from './resultadoContent'
import type { FunnelStoredResult } from './storage'

export interface NoEncajaOptions {
  readonly fetchImpl?: typeof fetch
}

interface NoEncajaState {
  attempting: boolean
  sent: boolean
}

interface NoEncajaContext {
  readonly result: FunnelStoredResult
  readonly options: NoEncajaOptions
  readonly state: NoEncajaState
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

async function sendNoEncaja(ctx: NoEncajaContext, message: string): Promise<void> {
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
    setText(byId('noencaja-error'), RESULTADO_CONTENT.errorEnvio)
    return
  }
  ctx.state.sent = true
  showConfirmation()
}

function handleNoEncajaClick(ctx: NoEncajaContext): void {
  if (ctx.state.attempting || ctx.state.sent) {
    return
  }
  const message = byId<HTMLTextAreaElement>('noencaja-mensaje')?.value.trim() ?? ''
  if (!message) {
    return
  }
  ctx.state.attempting = true
  void sendNoEncaja(ctx, message)
}

export function initNoEncajaForm(result: FunnelStoredResult, options: NoEncajaOptions = {}): void {
  const ctx: NoEncajaContext = { result, options, state: { attempting: false, sent: false } }
  byId('noencaja-submit')?.addEventListener('click', () => handleNoEncajaClick(ctx))
}
