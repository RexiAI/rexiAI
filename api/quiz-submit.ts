import type { ApiRequest, ApiResponse } from './_lib/httpTypes.js'
import { readMakeWebhookUrl, sendQuizLeadToMake } from './_lib/quiz/makeWebhook.js'
import { parseQuizSubmit, type QuizSubmitPayload } from './_lib/quiz/parseQuizSubmit.js'
import { buildQuizOperatorEmail } from './_lib/quiz/quizEmailBody.js'
import { readResendConfig, sendResendEmail, type ResendConfig } from './_lib/quiz/resendEmail.js'
import { buildVisitorDiagnosticEmail } from './_lib/quiz/visitorDiagnosticEmail.js'

const MSG_EMAIL_NOT_CONFIGURED = 'Email delivery is not configured'
const MSG_MAKE_NOT_CONFIGURED = 'CRM delivery is not configured'
const MSG_DELIVERY_FAILED = 'Failed to deliver quiz lead'

interface DeliveryFlags {
  crmSent: boolean
  visitorEmailSent: boolean
  operatorEmailSent: boolean
}

interface EmailFlags {
  visitorEmailSent: boolean
  operatorEmailSent: boolean
}

function errorBody(code: string, message: string, flags: DeliveryFlags) {
  return { error: { code, message }, ...flags }
}

async function attempt(run: () => Promise<boolean>): Promise<boolean> {
  try {
    return await run()
  } catch {
    return false
  }
}

async function attemptMake(lead: QuizSubmitPayload, fetchImpl: typeof fetch): Promise<boolean> {
  const url = readMakeWebhookUrl()
  if (!url) return false
  return attempt(() => sendQuizLeadToMake(lead, fetchImpl))
}

async function sendEmails(
  lead: QuizSubmitPayload,
  config: ResendConfig,
  fetchImpl: typeof fetch
): Promise<EmailFlags> {
  const visitorEmailSent = await attempt(() =>
    sendResendEmail(buildVisitorDiagnosticEmail(lead), config, { to: lead.email, fetchImpl })
  )
  const operatorEmailSent = await attempt(() =>
    sendResendEmail(buildQuizOperatorEmail(lead), config, { to: config.to, fetchImpl })
  )
  return { visitorEmailSent, operatorEmailSent }
}

function respondDelivery(res: ApiResponse, makeConfigured: boolean, flags: DeliveryFlags): void {
  if (!makeConfigured) {
    res
      .status(503)
      .json(errorBody('MAKE_NOT_CONFIGURED', MSG_MAKE_NOT_CONFIGURED, flags))
    return
  }
  if (!flags.crmSent || !flags.visitorEmailSent || !flags.operatorEmailSent) {
    res.status(502).json(errorBody('DELIVERY_FAILED', MSG_DELIVERY_FAILED, flags))
    return
  }
  res.status(200).json({ ok: true, ...flags })
}

async function deliverLead(
  lead: QuizSubmitPayload,
  res: ApiResponse,
  fetchImpl: typeof fetch
): Promise<void> {
  const resend = readResendConfig()
  const makeUrl = readMakeWebhookUrl()
  if (!resend) {
    const crmSent = makeUrl ? await attemptMake(lead, fetchImpl) : false
    res.status(503).json(
      errorBody('EMAIL_NOT_CONFIGURED', MSG_EMAIL_NOT_CONFIGURED, {
        crmSent,
        visitorEmailSent: false,
        operatorEmailSent: false,
      })
    )
    return
  }
  const emails = await sendEmails(lead, resend, fetchImpl)
  const crmSent = await attemptMake(lead, fetchImpl)
  respondDelivery(res, makeUrl !== '', { crmSent, ...emails })
}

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
  await deliverLead(lead, res, fetchImpl)
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  await handleQuizSubmit(req, res)
}
