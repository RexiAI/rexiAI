import type { NoEncajaSubmitPayload, QuizSubmitPayload } from '../../quiz/parseQuizSubmit.js'
import {
  buildNoEncajaOperatorEmail,
  buildQuizOperatorEmail,
  type RenderedEmail,
} from '../../quiz/quizEmailBody.js'
import { readResendConfig, sendResendClassified } from '../../quiz/resendEmail.js'
import { buildVisitorDiagnosticEmail } from '../../quiz/visitorDiagnosticEmail.js'
import type { DeliveryOutcome, OutboxConsumer } from '../outboxPolicy.js'
import type { DedupStore } from '../store.js'
import type { OutboxJobRow } from '../types.js'

type ConsumerName = 'email.visitor' | 'email.operator'

interface EmailJobPayload {
  kind?: 'quiz' | 'noencaja'
  lead?: QuizSubmitPayload | NoEncajaSubmitPayload
}

interface PreparedEmail {
  email: RenderedEmail
  to: string
}

export interface ResendConsumerDeps {
  dedupStore: DedupStore
  fetchImpl?: typeof fetch
}

interface EmailDeliveryInput {
  dedupStore: DedupStore
  consumerName: ConsumerName
  idempotencyKey: string
  prepare: (to: string) => PreparedEmail | null
  fetchImpl?: typeof fetch
}

async function deliverEmail(input: EmailDeliveryInput): Promise<DeliveryOutcome> {
  if (await input.dedupStore.alreadyProcessed(input.consumerName, input.idempotencyKey)) {
    return { ok: true }
  }
  const config = readResendConfig()
  if (!config) return { ok: false, classification: 'transient', code: 'EMAIL_NOT_CONFIGURED' }
  const prepared = input.prepare(config.to)
  if (!prepared) return { ok: false, classification: 'transient', code: 'EMAIL_NOT_CONFIGURED' }
  const outcome = await sendResendClassified(prepared.email, config, {
    to: prepared.to,
    idempotencyKey: input.idempotencyKey,
    fetchImpl: input.fetchImpl,
  })
  if (outcome.ok) {
    await input.dedupStore.markProcessed(input.consumerName, input.idempotencyKey)
  }
  return outcome
}

function visitorConsumer(deps: ResendConsumerDeps): OutboxConsumer {
  return async (job: OutboxJobRow) => {
    const lead = (job.payload as EmailJobPayload).lead as QuizSubmitPayload | undefined
    if (!lead) return { ok: false, classification: 'permanent', code: 'INVALID_PAYLOAD' }
    return deliverEmail({
      dedupStore: deps.dedupStore,
      consumerName: 'email.visitor',
      idempotencyKey: `${job.eventId}:visitor`,
      prepare: () =>
        lead.email ? { email: buildVisitorDiagnosticEmail(lead), to: lead.email } : null,
      fetchImpl: deps.fetchImpl,
    })
  }
}

function operatorConsumer(deps: ResendConsumerDeps): OutboxConsumer {
  return async (job: OutboxJobRow) => {
    const payload = job.payload as EmailJobPayload
    if (!payload.lead) return { ok: false, classification: 'permanent', code: 'INVALID_PAYLOAD' }
    const noEncaja = payload.kind === 'noencaja'
    const lead = payload.lead
    return deliverEmail({
      dedupStore: deps.dedupStore,
      consumerName: 'email.operator',
      idempotencyKey: `${job.eventId}:operator`,
      prepare: (to) => ({
        email: noEncaja
          ? buildNoEncajaOperatorEmail(lead as NoEncajaSubmitPayload)
          : buildQuizOperatorEmail(lead as QuizSubmitPayload),
        to,
      }),
      fetchImpl: deps.fetchImpl,
    })
  }
}

export function createResendConsumers(
  deps: ResendConsumerDeps
): Pick<Record<string, OutboxConsumer>, ConsumerName> {
  return {
    'email.visitor': visitorConsumer(deps),
    'email.operator': operatorConsumer(deps),
  }
}
