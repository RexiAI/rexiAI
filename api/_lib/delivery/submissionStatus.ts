import type { OutboxJobRow, OutboxTopic } from './types.js'

export type ChannelState = 'accepted' | 'delivered' | 'dead_letter' | 'not_applicable'

export const CHANNELS: Array<{ key: string; topic: OutboxTopic }> = [
  { key: 'email_visitor', topic: 'email.visitor' },
  { key: 'email_operator', topic: 'email.operator' },
  { key: 'crm_contact', topic: 'crm.contact' },
  { key: 'crm_opportunity', topic: 'crm.opportunity' },
  { key: 'meta_complete', topic: 'meta.complete' },
  { key: 'meta_lead', topic: 'meta.lead' },
  { key: 'meta_schedule', topic: 'meta.schedule' },
  { key: 'crm_booking', topic: 'crm.booking' },
]

const EMAIL_TOPICS: OutboxTopic[] = ['email.visitor', 'email.operator']
const CRM_TOPICS: OutboxTopic[] = ['crm.contact', 'crm.opportunity', 'crm.booking']
const META_TOPICS: OutboxTopic[] = ['meta.complete', 'meta.lead', 'meta.schedule']

const ALLOWED_ERROR_CODES = new Set([
  'NETWORK',
  'NOT_CONFIGURED',
  'INVALID_PAYLOAD',
  'CRM_CONTACT_NOT_FOUND',
  'CRM_NOT_CONFIGURED',
  'META_NOT_CONFIGURED',
  'EMAIL_NOT_CONFIGURED',
  'LEASE_EXPIRED',
  'DELIVERY_STORE_ERROR',
  'NO_CONSUMER',
  'ERROR',
])
const HTTP_CODE_RE = /^HTTP_\d{3}$/

export function safeErrorCode(raw: string | null): string | null {
  if (!raw) return null
  if (ALLOWED_ERROR_CODES.has(raw) || HTTP_CODE_RE.test(raw)) return raw
  return 'ERROR'
}

function channelState(job: OutboxJobRow | undefined): ChannelState {
  if (!job) return 'not_applicable'
  if (job.status === 'sent') return 'delivered'
  if (job.status === 'dead_letter') return 'dead_letter'
  return 'accepted'
}

function groupStatus(topics: OutboxTopic[], jobs: OutboxJobRow[]): 'empty' | 'pending' | 'done' {
  const group = jobs.filter((job) => topics.includes(job.eventType))
  if (group.length === 0) return 'empty'
  return group.every((job) => job.status === 'sent') ? 'done' : 'pending'
}

function milestonesFor(jobs: OutboxJobRow[]): string[] {
  const milestones = ['accepted']
  if (groupStatus(EMAIL_TOPICS, jobs) === 'done') milestones.push('email_delivered')
  if (groupStatus(CRM_TOPICS, jobs) === 'done') milestones.push('crm_synced')
  if (groupStatus(META_TOPICS, jobs) === 'done') milestones.push('meta_sent')
  return milestones
}

export interface SubmissionStatusBody {
  event_id: string
  milestones: string[]
  channels: Record<string, ChannelState>
  jobs: Array<{
    topic: OutboxTopic
    status: string
    attempts: number
    last_error_code: string | null
  }>
}

export function buildSubmissionStatus(eventId: string, jobs: OutboxJobRow[]): SubmissionStatusBody {
  const byTopic = new Map(jobs.map((job) => [job.eventType, job]))
  const channels: Record<string, ChannelState> = {}
  for (const channel of CHANNELS) {
    channels[channel.key] = channelState(byTopic.get(channel.topic))
  }
  return {
    event_id: eventId,
    milestones: milestonesFor(jobs),
    channels,
    jobs: jobs.map((job) => ({
      topic: job.eventType,
      status: job.status,
      attempts: job.attempts,
      last_error_code: safeErrorCode(job.lastError),
    })),
  }
}
