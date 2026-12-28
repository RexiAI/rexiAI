import { envValue } from '../../admin/env.js'
import type { DeliveryOutcome, OutboxConsumer } from '../outboxPolicy.js'
import { classifyHttpStatus, responseStatus } from '../statusCodes.js'
import type { DedupStore } from '../store.js'
import type { OutboxJobRow, OutboxTopic } from '../types.js'

import { hashEmail, hashPhone } from './metaHashing.js'

export const META_EVENT_NAMES: Record<string, string> = {
  'meta.complete': 'CompleteRegistration',
  'meta.lead': 'Lead',
  'meta.schedule': 'Schedule',
}

export interface MetaConfig {
  token: string
  pixelId: string
}

export interface MetaJobPayload {
  event_id?: string
  email?: string
  phone?: string
  fbp?: string
  fbc?: string
  event_source_url?: string
  event_time?: number
}

export interface MetaCapiDeps {
  dedupStore: DedupStore
  fetchImpl?: typeof fetch
}

export function readMetaConfig(): MetaConfig | null {
  const token = envValue('META_CAPI_TOKEN')
  const pixelId = envValue('META_PIXEL_ID')
  if (!token || !pixelId) return null
  return { token, pixelId }
}

function hashField(
  value: string | undefined,
  hasher: (raw: string) => string | null
): string[] | null {
  const hash = hasher(value ?? '')
  return hash === null ? null : [hash]
}

function userData(payload: MetaJobPayload): Record<string, unknown> {
  const user: Record<string, unknown> = {}
  const em = hashField(payload.email, hashEmail)
  const ph = hashField(payload.phone, hashPhone)
  if (em !== null) user.em = em
  if (ph !== null) user.ph = ph
  for (const key of ['fbp', 'fbc'] as const) {
    const value = payload[key]
    if (value) user[key] = value
  }
  return user
}

export function buildMetaCapiBody(
  eventName: string,
  payload: MetaJobPayload
): Record<string, unknown> {
  const event: Record<string, unknown> = {
    event_name: eventName,
    event_time: typeof payload.event_time === 'number' ? payload.event_time : 0,
    event_id: payload.event_id ?? '',
    action_source: 'website',
    user_data: userData(payload),
  }
  if (payload.event_source_url) {
    event.event_source_url = payload.event_source_url
  }
  return { data: [event] }
}

interface PostEventsInput {
  config: MetaConfig
  eventName: string
  payload: MetaJobPayload
  fetchImpl?: typeof fetch
}

async function postEvents(input: PostEventsInput): Promise<DeliveryOutcome> {
  const pixel = encodeURIComponent(input.config.pixelId)
  const token = encodeURIComponent(input.config.token)
  const url = `https://graph.facebook.com/v19.0/${pixel}/events?access_token=${token}`
  const fetchImpl = input.fetchImpl ?? fetch
  try {
    const response = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildMetaCapiBody(input.eventName, input.payload)),
    })
    return classifyHttpStatus(responseStatus(response))
  } catch {
    return { ok: false, classification: 'transient', code: 'NETWORK' }
  }
}

interface SendMetaInput {
  topic: OutboxTopic
  job: OutboxJobRow
  deps: MetaCapiDeps
}

async function sendMetaJob(input: SendMetaInput): Promise<DeliveryOutcome> {
  const eventName = META_EVENT_NAMES[input.topic]
  const payload = input.job.payload as MetaJobPayload
  const dedupKey = `meta:${eventName}:${payload.event_id ?? ''}`
  const dedup = input.deps.dedupStore
  if (await dedup.alreadyProcessed('meta', dedupKey)) return { ok: true }
  const config = readMetaConfig()
  if (!config) return { ok: false, classification: 'transient', code: 'META_NOT_CONFIGURED' }
  const outcome = await postEvents({
    config,
    eventName,
    payload,
    fetchImpl: input.deps.fetchImpl,
  })
  if (outcome.ok) await dedup.markProcessed('meta', dedupKey)
  return outcome
}

export function createMetaCapiConsumers(
  deps: MetaCapiDeps
): Partial<Record<OutboxTopic, OutboxConsumer>> {
  const consumers: Partial<Record<OutboxTopic, OutboxConsumer>> = {}
  const topics: OutboxTopic[] = ['meta.complete', 'meta.lead', 'meta.schedule']
  for (const topic of topics) {
    consumers[topic] = (job) => sendMetaJob({ topic, job, deps })
  }
  return consumers
}
