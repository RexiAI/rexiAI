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
  const to = readEnv('OPERATOR_EMAIL')
  if (!apiKey || !to) {
    return null
  }
  const from = readEnv('RESEND_FROM') || DEFAULT_FROM
  return { apiKey, from, to }
}

export async function sendQuizResendEmail(
  email: RenderedEmail,
  config: ResendConfig,
  fetchImpl: typeof fetch = fetch
): Promise<boolean> {
  const response = await fetchImpl(RESEND_API_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: config.from,
      to: [config.to],
      subject: email.subject,
      text: email.text,
      html: email.html,
    }),
  })
  return response.ok
}
