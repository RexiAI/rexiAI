import { envValue } from '../../admin/env.js'
import type { DeliveryOutcome } from '../outboxPolicy.js'

const AIRTABLE_API = 'https://api.airtable.com/v0'

export interface AirtableConfig {
  apiKey: string
  baseId: string
  contactsTable: string
  opportunitiesTable: string
}

export interface AirtableRecord {
  id: string
  fields: Record<string, unknown>
}

export type AirtableResult = { ok: true; value: unknown } | Extract<DeliveryOutcome, { ok: false }>

export function readAirtableConfig(): AirtableConfig | null {
  const apiKey = envValue('AIRTABLE_API_KEY')
  const baseId = envValue('AIRTABLE_BASE_ID')
  if (!apiKey || !baseId) return null
  return {
    apiKey,
    baseId,
    contactsTable: envValue('AIRTABLE_CONTACTS_TABLE') ?? 'Contacts',
    opportunitiesTable: envValue('AIRTABLE_OPPORTUNITIES_TABLE') ?? 'Opportunities',
  }
}

export function escapeFormulaValue(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
}

export function airtableTableUrl(config: AirtableConfig, table: string): string {
  return `${AIRTABLE_API}/${encodeURIComponent(config.baseId)}/${encodeURIComponent(table)}`
}

export function airtableSearchUrl(config: AirtableConfig, table: string, formula: string): string {
  const encoded = encodeURIComponent(formula)
  return `${airtableTableUrl(config, table)}?filterByFormula=${encoded}`
}
