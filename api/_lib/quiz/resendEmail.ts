import type { RenderedEmail } from './quizEmailBody.js'

const RESEND_API_URL = 'https://api.resend.com/emails'
const DEFAULT_FROM = 'onboarding@resend.dev'

export interface ResendConfig {
  apiKey: string
  from: string
  to: string
}

function readEnv(key: string): string {
  const val = process.env[key]
  return typeof val === 'string' ? val.trim() : ''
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
  return { apiKey, from, to }
}

export async function sendQuizResendEmail(
  email: RenderedEmail,
  config: ResendConfig,
  fetchImpl: typeof fetch = fetch
): Promise<boolean> {
  const payload: Record<string, unknown> = {
    from: config.from,
    to: [config.to],
    subject: email.subject,
    text: email.text,
    html: email.html,
  }
  if (email.replyTo) {
    payload.reply_to = email.replyTo
  }
  const response = await fetchImpl(RESEND_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })
  if (!response.ok) {
    const detail = typeof response.text === 'function' ? await response.text().catch(() => '') : ''
    // eslint-disable-next-line no-console
    console.error(`[quiz-email] Resend HTTP ${response.status}: ${detail.slice(0, 300)}`)
  }
  return response.ok
}
