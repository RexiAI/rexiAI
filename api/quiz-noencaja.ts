import type { ApiRequest, ApiResponse } from './_lib/httpTypes.js'
import { parseNoEncajaSubmit } from './_lib/quiz/parseQuizSubmit.js'
import { buildNoEncajaOperatorEmail } from './_lib/quiz/quizEmailBody.js'
import { readResendConfig, sendResendEmail } from './_lib/quiz/resendEmail.js'

export async function handleQuizNoEncaja(
  req: ApiRequest,
  res: ApiResponse,
  fetchImpl: typeof fetch = fetch
): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Use POST' } })
    return
  }
  const lead = parseNoEncajaSubmit(req.body)
  if (!lead) {
    res
      .status(400)
      .json({ error: { code: 'INVALID_PAYLOAD', message: 'Invalid follow-up payload' } })
    return
  }
  const config = readResendConfig()
  if (!config) {
    res.status(503).json({
      error: { code: 'EMAIL_NOT_CONFIGURED', message: 'Email delivery is not configured' },
    })
    return
  }
  const emailSent = await sendResendEmail(buildNoEncajaOperatorEmail(lead), config, {
    to: config.to,
    fetchImpl,
  })
  if (!emailSent) {
    res
      .status(502)
      .json({ error: { code: 'EMAIL_ERROR', message: 'Failed to deliver follow-up notification' } })
    return
  }
  res.status(200).json({ ok: true })
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  await handleQuizNoEncaja(req, res)
}
