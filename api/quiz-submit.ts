import type { ApiRequest, ApiResponse } from './_lib/httpTypes.js'
import { sendMetaCapiRegistration } from './_lib/quiz/metaCapi.js'
import { parseQuizSubmit } from './_lib/quiz/parseQuizSubmit.js'
import { buildQuizOperatorEmail } from './_lib/quiz/quizEmailBody.js'
import { readResendConfig, sendQuizResendEmail } from './_lib/quiz/resendEmail.js'

export async function handleQuizSubmit(
  req: ApiRequest,
  res: ApiResponse,
  fetchImpl: typeof fetch = fetch
): Promise<void> {
  if (req.method !== 'POST') {
    res.status(405).json({ error: { code: 'METHOD_NOT_ALLOWED', message: 'Use POST' } })
    return
  }
  const lead = parseQuizSubmit(req.body)
  if (!lead) {
    res.status(400).json({ error: { code: 'INVALID_PAYLOAD', message: 'Invalid quiz payload' } })
    return
  }
  const config = readResendConfig()
  if (!config) {
    res.status(503).json({
      error: { code: 'EMAIL_NOT_CONFIGURED', message: 'Email delivery is not configured' },
    })
    return
  }
  const emailSent = await sendQuizResendEmail(buildQuizOperatorEmail(lead), config, fetchImpl)
  if (!emailSent) {
    res
      .status(502)
      .json({ error: { code: 'EMAIL_ERROR', message: 'Failed to deliver quiz notification' } })
    return
  }
  const capiSent = await sendMetaCapiRegistration(lead, fetchImpl)
  res.status(200).json({ ok: true, capiSent })
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  await handleQuizSubmit(req, res)
}
