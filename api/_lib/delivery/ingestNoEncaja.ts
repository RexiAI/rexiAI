import type { NoEncajaSubmitPayload } from '../quiz/parseQuizSubmit.js'

import { canonicalQuizEventId, withEventTime, type IngestResult } from './ingestQuiz.js'
import type { DeliveryStore } from './store.js'
import type { InboxEventInput, NewOutboxJob } from './types.js'

export function buildNoEncajaJobs(lead: NoEncajaSubmitPayload, eventId: string): NewOutboxJob[] {
  return [
    {
      eventId,
      eventType: 'email.operator',
      payload: { event_id: eventId, kind: 'noencaja', lead },
      aggregateType: 'quiz_submission',
      aggregateId: eventId,
    },
  ]
}

export interface IngestNoEncajaInput {
  store: DeliveryStore
  idempotencyKey: string
  lead: NoEncajaSubmitPayload
  now?: Date
}

function noEncajaInboxEvent(eventId: string, lead: NoEncajaSubmitPayload): InboxEventInput {
  return {
    eventId,
    kind: 'noencaja',
    brand: 'rexiai',
    payload: lead as unknown as Record<string, unknown>,
  }
}

export async function ingestNoEncajaSubmission(input: IngestNoEncajaInput): Promise<IngestResult> {
  const eventId = canonicalQuizEventId('rexiai', input.idempotencyKey)
  const now = input.now ?? new Date()
  const jobs = withEventTime(buildNoEncajaJobs(input.lead, eventId), now)
  const result = await input.store.insertInboxWithJobs(
    noEncajaInboxEvent(eventId, input.lead),
    jobs
  )
  return { event_id: eventId, inserted: result.inserted }
}
