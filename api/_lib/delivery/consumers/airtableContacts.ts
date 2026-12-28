import type { DeliveryOutcome } from '../outboxPolicy.js'
import type { OutboxJobRow } from '../types.js'

import { escapeFormulaValue, type AirtableConfig, type AirtableRecord } from './airtableConfig.js'
import { createRecord, findRecords, firstRecord, updateRecord } from './airtableRecords.js'

export interface QuizLead {
  nombre?: string
  email?: string
  telefono?: string
  costeOportunidad?: number
  encaja?: boolean
}

export interface JobContext {
  config: AirtableConfig
  fetchImpl: typeof fetch
  job: OutboxJobRow
}

export const INVALID_PAYLOAD: DeliveryOutcome = {
  ok: false,
  classification: 'permanent',
  code: 'INVALID_PAYLOAD',
}

export const CONTACT_NOT_FOUND: DeliveryOutcome = {
  ok: false,
  classification: 'permanent',
  code: 'CRM_CONTACT_NOT_FOUND',
}

export const CRM_NOT_CONFIGURED: DeliveryOutcome = {
  ok: false,
  classification: 'transient',
  code: 'CRM_NOT_CONFIGURED',
}

export type ContactLookup =
  { ok: true; record: AirtableRecord | null } | { ok: false; error: DeliveryOutcome }

export function outcomeOf(result: { ok: boolean }): DeliveryOutcome {
  return result.ok ? { ok: true } : (result as Extract<DeliveryOutcome, { ok: false }>)
}

export async function upsertRecord(input: {
  ctx: JobContext
  table: string
  existing: AirtableRecord | null
  fields: Record<string, unknown>
}): Promise<DeliveryOutcome> {
  const { ctx, table, existing, fields } = input
  if (existing) {
    const result = await updateRecord({
      config: ctx.config,
      fetchImpl: ctx.fetchImpl,
      table,
      recordId: existing.id,
      fields,
    })
    return outcomeOf(result)
  }
  const result = await createRecord({
    config: ctx.config,
    fetchImpl: ctx.fetchImpl,
    table,
    fields,
  })
  return outcomeOf(result)
}

export async function findContactByEvent(ctx: JobContext): Promise<ContactLookup> {
  const formula = `{Quiz Event ID}='${escapeFormulaValue(ctx.job.eventId)}'`
  const found = await findRecords({
    config: ctx.config,
    fetchImpl: ctx.fetchImpl,
    table: ctx.config.contactsTable,
    formula,
  })
  if (!found.ok) return { ok: false, error: outcomeOf(found) }
  return { ok: true, record: firstRecord(found) }
}

function contactFields(lead: QuizLead, eventId: string): Record<string, unknown> {
  const fields: Record<string, unknown> = {
    'First Name': lead.nombre ?? '',
    Email: lead.email ?? '',
    Phone: lead.telefono ?? '',
    'Estimated Value': lead.costeOportunidad ?? 0,
    'Quiz Event ID': eventId,
  }
  if (lead.encaja === false) {
    fields['Title'] = 'no_califica'
  }
  return fields
}

export async function contactJob(ctx: JobContext): Promise<DeliveryOutcome> {
  const lead = (ctx.job.payload as { lead?: QuizLead }).lead
  if (!lead) return INVALID_PAYLOAD
  const contact = await findContactByEvent(ctx)
  if (!contact.ok) return contact.error
  return upsertRecord({
    ctx,
    table: ctx.config.contactsTable,
    existing: contact.record,
    fields: contactFields(lead, ctx.job.eventId),
  })
}
