import { useState, type Dispatch, type FormEvent, type SetStateAction } from 'react'

import { hasMarketingConsent } from '../../domain/cookieConsent'
import type { StoredQuizResult } from '../../domain/quizStorage'
import { readAttribution, readMetaCookies } from '../../domain/quizTracking'
import { buildNoEncajaWebhookPayload, postWebhook } from '../../domain/quizWebhook'
import { usePendingIdempotencyKey } from '../../pages/usePendingIdempotencyKey'

function resolveMetaCookies(fbclid: string) {
  return hasMarketingConsent()
    ? readMetaCookies(document.cookie || '', fbclid)
    : { fbp: '', fbc: '' }
}

interface FollowUpDispatch {
  webhookUrl: string
  result: StoredQuizResult
  fields: { nombre: string; email: string; mensaje: string }
  idempotencyKey: string
}

async function dispatchFollowUp(input: FollowUpDispatch): Promise<boolean> {
  if (!input.webhookUrl.trim()) {
    return true
  }
  const attribution = readAttribution()
  const payload = buildNoEncajaWebhookPayload({
    nombre: input.fields.nombre.trim(),
    email: input.fields.email.trim(),
    mensaje: input.fields.mensaje.trim(),
    disqualifyReason: input.result.disqualifyReason,
    score: input.result.score,
    entornoOtro: input.result.entorno_otro ?? '',
    answers: input.result.answers,
    attribution,
    metaCookies: resolveMetaCookies(attribution.fbclid),
    eventSourceUrl: window.location?.href ?? '',
  })
  return postWebhook(input.webhookUrl, payload, { idempotencyKey: input.idempotencyKey })
}

function initialContactField(result: StoredQuizResult, key: 'nombre' | 'email'): string {
  return result.contact ? result.contact[key] : ''
}

function initialFields(result: StoredQuizResult) {
  return {
    nombre: initialContactField(result, 'nombre'),
    email: initialContactField(result, 'email'),
    mensaje: '',
  }
}

function makeFieldHandlers(
  setFields: Dispatch<SetStateAction<{ nombre: string; email: string; mensaje: string }>>
) {
  const set = (key: 'nombre' | 'email' | 'mensaje') => (value: string) =>
    setFields((prev) => ({ ...prev, [key]: value }))
  return {
    onChangeNombre: set('nombre'),
    onChangeEmail: set('email'),
    onChangeMensaje: set('mensaje'),
  }
}

export function useNoEncajaFollowUp(result: StoredQuizResult, noEncajaWebhookUrl: string) {
  const [fields, setFields] = useState(() => initialFields(result))
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const keys = usePendingIdempotencyKey()
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    const ok = await dispatchFollowUp({
      webhookUrl: noEncajaWebhookUrl,
      result,
      fields,
      idempotencyKey: keys.keyForAttempt(),
    })
    keys.settle(ok)
    setStatus(ok ? 'sent' : 'error')
  }
  const formProps = {
    ...fields,
    sending: status === 'sending',
    ...makeFieldHandlers(setFields),
    onSubmit,
  }
  return { submitted: status === 'sent', failed: status === 'error', formProps }
}
