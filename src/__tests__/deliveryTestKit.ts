import { createMemoryDeliveryStore } from '../../api/_lib/delivery/memoryStore'
import type { BookingEventRecord, DeliveryStore } from '../../api/_lib/delivery/store'
import type { NewOutboxJob, OutboxTopic } from '../../api/_lib/delivery/types'
import type { ApiRequest, ApiResponse } from '../../api/_lib/httpTypes'
import type { NoEncajaSubmitPayload, QuizSubmitPayload } from '../../api/_lib/quiz/parseQuizSubmit'
import { parseNoEncajaSubmit, parseQuizSubmit } from '../../api/_lib/quiz/parseQuizSubmit'

export const UUID_KEY = '123e4567-e89b-42d3-a456-426614174000'
export const EVENT_ID = `rexiai:quiz:${UUID_KEY}`
export const NOW = new Date('2030-01-01T00:00:00.000Z')

export const VALID_QUIZ_BODY = {
  nombre: 'Ana',
  empresa: 'Acme SL',
  email: 'ana@acme.es',
  telefono: '+34 600 123 456',
  rol: 'yo',
  score: 95,
  encaja: true,
  nivel: 'critico',
  horas_anuales: 576,
  dias_laborables_anuales: 72,
  coste_oportunidad: 28800,
  disqualify_reason: '',
  entorno_otro: '',
  answers: { entorno: 'm365', empleados: '50_150' },
  tags: ['encaja'],
  locale: 'es',
  utm_source: 'meta',
  utm_medium: 'cpc',
  utm_campaign: 'dlp_q1',
  fbp: 'fb.1.1700000000.42',
  fbc: 'fb.1.1700000000.click123',
  event_source_url: 'https://www.rexi-ai.com/quiz',
}

export const VALID_NOENCAJA_BODY = {
  nombre: 'Lucía',
  email: 'lucia@micro.es',
  mensaje: 'Somos 18 pero crecemos',
  disqualify_reason: 'menos_20_empleados',
  score: 0,
  entorno_otro: '',
  answers: { entorno: 'm365' },
  utm_source: 'meta',
  utm_campaign: 'dlp_q1',
  event_source_url: 'https://www.rexi-ai.com/quiz',
}

export function quizLead(overrides: Record<string, unknown> = {}): QuizSubmitPayload {
  const lead = parseQuizSubmit({ ...VALID_QUIZ_BODY, ...overrides })
  if (!lead) throw new Error('invalid quiz fixture')
  return lead
}

export function noEncajaLead(overrides: Record<string, unknown> = {}): NoEncajaSubmitPayload {
  const lead = parseNoEncajaSubmit({ ...VALID_NOENCAJA_BODY, ...overrides })
  if (!lead) throw new Error('invalid no-encaja fixture')
  return lead
}

export function createMockRes() {
  const captured: {
    status: number
    body: unknown
    headers: Record<string, string>
    ended: boolean
  } = { status: 0, body: null, headers: {}, ended: false }
  const res: ApiResponse = {
    status(code: number) {
      captured.status = code
      return res
    },
    json(payload: unknown) {
      captured.body = payload
    },
    setHeader(name: string, value: string | number | readonly string[]) {
      captured.headers[name.toLowerCase()] = String(value)
    },
    end() {
      captured.ended = true
    },
  }
  return { res, captured }
}

export function postRequest(
  body: unknown,
  headers: Record<string, string> = { 'Idempotency-Key': UUID_KEY }
): ApiRequest {
  return { method: 'POST', headers, body }
}

export function newJob(
  eventId: string,
  eventType: OutboxTopic,
  payload: Record<string, unknown> = {}
): NewOutboxJob {
  return {
    eventId,
    eventType,
    payload: { event_id: eventId, ...payload },
    aggregateType: 'test',
    aggregateId: eventId,
  }
}

function uniqueSeedEventId(): string {
  return `evt-${Math.random().toString(36).slice(2)}`
}

export async function seedJob(
  store: DeliveryStore,
  input: { eventId?: string; topic?: OutboxTopic; payload?: Record<string, unknown> } = {}
): Promise<{ eventId: string; jobId: string }> {
  const eventId = input.eventId === undefined ? uniqueSeedEventId() : input.eventId
  const topic = input.topic === undefined ? 'email.operator' : input.topic
  await store.insertInboxWithJobs({ eventId, kind: 'quiz', brand: 'rexiai', payload: {} }, [
    newJob(eventId, topic, input.payload),
  ])
  const found = await store.getEventWithJobs(eventId)
  const jobs = found === null ? [] : found.jobs
  const first = jobs[0]
  return { eventId, jobId: first === undefined ? '' : first.id }
}

export function memoryStore(): DeliveryStore {
  return createMemoryDeliveryStore()
}

export interface BookingFixture {
  eventId?: string
  triggerEvent: string
  uid?: string
  startTime?: string
  createdAt?: string
  kind?: 'calcom' | 'reconciliation'
}

export function bookingEvent(fixture: BookingFixture): BookingEventRecord {
  const uid = fixture.uid ?? 'B1'
  const createdAt = fixture.createdAt ?? '2029-12-01T10:00:00.000Z'
  return {
    eventId: fixture.eventId ?? `rexiai:calcom:${fixture.triggerEvent}:${createdAt}`,
    kind: fixture.kind ?? 'calcom',
    brand: 'rexiai',
    payload: { uid },
    triggerEvent: fixture.triggerEvent,
    bookingUid: uid,
    startTime: fixture.startTime ?? '2030-01-15T10:00:00.000Z',
    sourceCreatedAt: createdAt,
    attendeeEmail: 'ana@acme.es',
    attendeePhone: '',
    now: NOW,
  }
}

export function secondsAfter(seconds: number): Date {
  return new Date(NOW.getTime() + seconds * 1000)
}
