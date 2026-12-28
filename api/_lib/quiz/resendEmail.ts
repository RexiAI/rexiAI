import type { DeliveryOutcome } from '../delivery/outboxPolicy.js'
import { classifyHttpStatus, responseStatus } from '../delivery/statusCodes.js'

import type { RenderedEmail } from './quizEmailBody.js'

const RESEND_API_URL = 'https://api.resend.com/emails'
const DEFAULT_FROM = 'onboarding@resend.dev'
const DEFAULT_COMPANY_REPLY = 'info@rexi-ai.com'

export interface ResendConfig {
  apiKey: string
  from: string
  to: string
  companyReplyTo: string
}

export interface ResendSendOptions {
  to: string
  idempotencyKey?: string
  fetchImpl?: typeof fetch
}

function readEnv(key: string): string {
  const val = process.env[key]
  return typeof val === 'string' ? val.trim() : ''
}

export function readCompanyReplyEmail(): string {
  return readEnv('VITE_LEGAL_EMAIL') || DEFAULT_COMPANY_REPLY
}

export function readResendConfig(): ResendConfig | null {
  const apiKey = readEnv('RESEND_API_KEY')
  // Reuse the project's existing Vercel email variables when the quiz-specific
  // aliases are not configured.
  const to = readEnv('OPERATOR_EMAIL') || readEnv('EMAIL_TO')
  if (!apiKey || !to) {
    return null
  }
  const from = readEnv('RESEND_FROM') || readEnv('EMAIL_FROM') || DEFAULT_FROM
  return { apiKey, from, to, companyReplyTo: readCompanyReplyEmail() }
}

function buildResendPayload(
  email: RenderedEmail,
  to: string,
  from: string
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    from,
    to: [to],
    subject: email.subject,
    text: email.text,
    html: email.html,
  }
  if (email.replyTo) {
    payload.reply_to = email.replyTo
  }
  return payload
}

function buildHeaders(config: ResendConfig, idempotencyKey?: string): Record<string, string> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${config.apiKey}`,
    'Content-Type': 'application/json',
  }
  if (idempotencyKey) {
    headers['Idempotency-Key'] = idempotencyKey
  }
  return headers
}

/**
 * Sends one email and returns a classified outcome. Logs carry only the HTTP
 * status code — never the recipient, body, API key or provider response body.
 */
export async function sendResendClassified(
  email: RenderedEmail,
  config: ResendConfig,
  options: ResendSendOptions
): Promise<DeliveryOutcome> {
  const fetchImpl = options.fetchImpl ?? fetch
  try {
    const response = await fetchImpl(RESEND_API_URL, {
      method: 'POST',
      headers: buildHeaders(config, options.idempotencyKey),
      body: JSON.stringify(buildResendPayload(email, options.to, config.from)),
    })
    if (response.ok) return { ok: true }
    const status = responseStatus(response)
    // eslint-disable-next-line no-console
    console.error(`[quiz-email] Resend HTTP ${status}`)
    return classifyHttpStatus(status)
  } catch {
    return { ok: false, classification: 'transient', code: 'NETWORK' }
  }
}

export async function sendResendEmail(
  email: RenderedEmail,
  config: ResendConfig,
  options: ResendSendOptions
): Promise<boolean> {
  const outcome = await sendResendClassified(email, config, options)
  return outcome.ok
}
