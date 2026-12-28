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

async function reportFailure(response: Response): Promise<false> {
  const detail = typeof response.text === 'function' ? await response.text().catch(() => '') : ''
  // eslint-disable-next-line no-console
  console.error(`[quiz-email] Resend HTTP ${response.status}: ${detail.slice(0, 300)}`)
  return false
}

export async function sendResendEmail(
  email: RenderedEmail,
  config: ResendConfig,
  options: ResendSendOptions
): Promise<boolean> {
  const fetchImpl = options.fetchImpl ?? fetch
  try {
    const response = await fetchImpl(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(buildResendPayload(email, options.to, config.from)),
    })
    if (!response.ok) return reportFailure(response)
    return true
  } catch {
    return false
  }
}
