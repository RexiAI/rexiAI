import { isUuid } from '../admin/adsStore.js'
import type { QuizSubmitPayload } from '../quiz/parseQuizSubmit.js'

import type { DeliveryStore } from './store.js'
import type { InboxEventInput, NewOutboxJob, OutboxTopic } from './types.js'

export const QUIZ_BRAND: string = 'rexiai'

const BASE_TOPICS: OutboxTopic[] = [
  'email.visitor',
  'email.operator',
  'crm.contact',
  'meta.complete',
]
const QUALIFIED_TOPICS: OutboxTopic[] = ['crm.opportunity', 'meta.lead']
const META_TOPICS: OutboxTopic[] = ['meta.complete', 'meta.lead']

export function canonicalQuizEventId(brand: string, uuid: string): string {
  if (!isUuid(uuid)) {
    throw new Error('INVALID_IDEMPOTENCY_KEY')
  }
  return `${brand}:quiz:${uuid}`
}

function topicPayload(
  eventId: string,
  eventType: OutboxTopic,
  lead: QuizSubmitPayload
): Record<string, unknown> {
  const base = { event_id: eventId, kind: 'quiz', lead }
  if (!META_TOPICS.includes(eventType)) return base
  return {
    ...base,
    email: lead.email,
    phone: lead.telefono,
    fbp: lead.fbp,
    fbc: lead.fbc,
    event_source_url: lead.eventSourceUrl,
  }
}

function buildJob(eventId: string, eventType: OutboxTopic, lead: QuizSubmitPayload): NewOutboxJob {
  return {
    eventId,
    eventType,
    payload: topicPayload(eventId, eventType, lead),
    aggregateType: 'quiz_submission',
    aggregateId: eventId,
  }
}

export function buildQuizJobs(lead: QuizSubmitPayload, eventId: string): NewOutboxJob[] {
  const topics = lead.encaja ? [...BASE_TOPICS, ...QUALIFIED_TOPICS] : [...BASE_TOPICS]
  return topics.map((topic) => buildJob(eventId, topic, lead))
}

export function withEventTime(jobs: NewOutboxJob[], now: Date): NewOutboxJob[] {
  const eventTime = Math.floor(now.getTime() / 1000)
  return jobs.map((job) => ({
    ...job,
    payload: { ...job.payload, event_time: eventTime },
  }))
}

export interface IngestQuizInput {
  store: DeliveryStore
  idempotencyKey: string
  lead: QuizSubmitPayload
  now?: Date
}

export interface IngestResult {
  event_id: string
  inserted: boolean
}

function quizInboxEvent(eventId: string, lead: QuizSubmitPayload): InboxEventInput {
  return {
    eventId,
    kind: 'quiz',
    brand: QUIZ_BRAND,
    payload: lead as unknown as Record<string, unknown>,
  }
}

export async function ingestQuizSubmission(input: IngestQuizInput): Promise<IngestResult> {
  const eventId = canonicalQuizEventId(QUIZ_BRAND, input.idempotencyKey)
  const now = input.now ?? new Date()
  const jobs = withEventTime(buildQuizJobs(input.lead, eventId), now)
  const result = await input.store.insertInboxWithJobs(quizInboxEvent(eventId, input.lead), jobs)
  return { event_id: eventId, inserted: result.inserted }
}
