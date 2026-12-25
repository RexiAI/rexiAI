import { createHash } from 'node:crypto'

import { META_PIXEL_ID } from '../../../src/domain/quizMetaEvents.js'

import type { QuizSubmitPayload } from './parseQuizSubmit.js'

const CAPI_TIMEOUT_MS = 4000

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

function readEnv(key: string): string {
  const val = process.env[key]
  return typeof val === 'string' ? val.trim() : ''
}

function buildUserData(lead: QuizSubmitPayload): Record<string, unknown> {
  const phoneDigits = lead.telefono.replace(/[^\d]/g, '')
  return {
    em: [sha256(lead.email.trim().toLowerCase())],
    ...(phoneDigits ? { ph: [sha256(phoneDigits)] } : {}),
    ...(lead.fbp ? { fbp: lead.fbp } : {}),
    ...(lead.fbc ? { fbc: lead.fbc } : {}),
  }
}

function buildCapiBody(lead: QuizSubmitPayload): Record<string, unknown> {
  return {
    data: [
      {
        event_name: 'CompleteRegistration',
        event_time: Math.floor(Date.now() / 1000),
        action_source: 'website',
        event_source_url: lead.eventSourceUrl || undefined,
        user_data: buildUserData(lead),
        custom_data: {
          content_name: 'Diagnostico RexiAI',
          status: lead.encaja ? 'qualified' : 'not_qualified',
          value: lead.score,
          currency: 'EUR',
        },
      },
    ],
  }
}

function buildCapiRequestInit(lead: QuizSubmitPayload): RequestInit {
  const signal =
    typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
      ? AbortSignal.timeout(CAPI_TIMEOUT_MS)
      : undefined
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildCapiBody(lead)),
    ...(signal ? { signal } : {}),
  }
}

export async function sendMetaCapiRegistration(
  lead: QuizSubmitPayload,
  fetchImpl: typeof fetch = fetch
): Promise<boolean> {
  const token = readEnv('META_CAPI_TOKEN')
  if (!token) {
    return false
  }
  const pixelId = readEnv('META_PIXEL_ID') || META_PIXEL_ID
  const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(token)}`
  try {
    const response = await fetchImpl(url, buildCapiRequestInit(lead))
    return response.ok
  } catch {
    return false
  }
}
