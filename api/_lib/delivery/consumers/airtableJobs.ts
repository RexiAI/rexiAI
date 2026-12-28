import type { DeliveryOutcome } from '../outboxPolicy.js'

import { escapeFormulaValue } from './airtableConfig.js'
import {
  CONTACT_NOT_FOUND,
  findContactByEvent,
  INVALID_PAYLOAD,
  outcomeOf,
  upsertRecord,
  type JobContext,
  type QuizLead,
} from './airtableContacts.js'
import { findRecords, firstRecord } from './airtableRecords.js'

interface BookingJobPayload {
  email?: string
  booking_uid?: string
  status?: string
  trigger_event?: string
  start_time?: string
  booking_event_key?: string
}

function leadOf(ctx: JobContext): QuizLead | null {
  const lead = (ctx.job.payload as { lead?: QuizLead }).lead
  return lead ?? null
}

async function findOpportunity(ctx: JobContext) {
  const formula = `{Source Event ID}='${escapeFormulaValue(ctx.job.eventId)}'`
  return findRecords({
    config: ctx.config,
    fetchImpl: ctx.fetchImpl,
    table: ctx.config.opportunitiesTable,
    formula,
  })
}

function opportunityFields(
  lead: QuizLead,
  contactId: string,
  eventId: string
): Record<string, unknown> {
  return {
    'Opportunity Name': lead.nombre ?? '',
    Stage: 'Evaluation',
    Contacts: [contactId],
    'Opportunity Value': lead.costeOportunidad ?? 0,
    'Source Event ID': eventId,
  }
}

export async function opportunityJob(ctx: JobContext): Promise<DeliveryOutcome> {
  const lead = leadOf(ctx)
  if (!lead) return INVALID_PAYLOAD
  const contact = await findContactByEvent(ctx)
  if (!contact.ok) return contact.error
  if (!contact.record) {
    return { ok: false, classification: 'transient', code: 'CRM_CONTACT_NOT_FOUND' }
  }
  const found = await findOpportunity(ctx)
  if (!found.ok) return outcomeOf(found)
  return upsertRecord({
    ctx,
    table: ctx.config.opportunitiesTable,
    existing: firstRecord(found),
    fields: opportunityFields(lead, contact.record.id, ctx.job.eventId),
  })
}

function bookingEventKey(payload: BookingJobPayload): string {
  if (payload.booking_event_key) return payload.booking_event_key
  const trigger = payload.trigger_event ?? ''
  return `${trigger}:${payload.booking_uid ?? ''}:${payload.start_time ?? ''}`
}

function bookingFields(payload: BookingJobPayload): Record<string, unknown> {
  return {
    'Booking UID': payload.booking_uid ?? '',
    'Booking Status': payload.status === 'cancelled' ? 'cancelled' : 'scheduled',
    'Booking Start': payload.start_time ?? '',
    'Booking Event Key': bookingEventKey(payload),
  }
}

async function findContactByEmail(ctx: JobContext, email: string) {
  const formula = `LOWER({Email})='${escapeFormulaValue(email)}'`
  return findRecords({
    config: ctx.config,
    fetchImpl: ctx.fetchImpl,
    table: ctx.config.contactsTable,
    formula,
  })
}

export async function bookingJob(ctx: JobContext): Promise<DeliveryOutcome> {
  const payload = ctx.job.payload as BookingJobPayload
  const email = (payload.email ?? '').trim().toLowerCase()
  if (!email) return INVALID_PAYLOAD
  const found = await findContactByEmail(ctx, email)
  if (!found.ok) return outcomeOf(found)
  const existing = firstRecord(found)
  if (!existing) return CONTACT_NOT_FOUND
  return upsertRecord({
    ctx,
    table: ctx.config.contactsTable,
    existing,
    fields: bookingFields(payload),
  })
}
