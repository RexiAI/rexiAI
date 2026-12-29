import { classifyHttpStatus, responseStatus } from '../statusCodes.js'

import {
  airtableSearchUrl,
  airtableTableUrl,
  type AirtableConfig,
  type AirtableRecord,
  type AirtableResult,
} from './airtableConfig.js'

interface AirtableCall {
  config: AirtableConfig
  fetchImpl: typeof fetch
  url: string
  method: string
  body?: Record<string, unknown>
}

async function requestJson(input: AirtableCall): Promise<AirtableResult> {
  try {
    const response = await input.fetchImpl(input.url, {
      method: input.method,
      headers: {
        Authorization: `Bearer ${input.config.apiKey}`,
        'Content-Type': 'application/json',
      },
      ...(input.body === undefined ? {} : { body: JSON.stringify(input.body) }),
    })
    const classified = classifyHttpStatus(responseStatus(response))
    if (!classified.ok) return classified
    const parsed = (await response.json().catch(() => ({}))) as unknown
    return { ok: true, value: parsed }
  } catch {
    return { ok: false, classification: 'transient', code: 'NETWORK' }
  }
}

function parseRecords(value: unknown): AirtableRecord[] {
  if (!value || typeof value !== 'object') return []
  const raw = (value as { records?: unknown }).records
  if (!Array.isArray(raw)) return []
  return raw.filter(
    (item): item is AirtableRecord =>
      typeof item === 'object' && item !== null && typeof (item as AirtableRecord).id === 'string'
  )
}

export function firstRecord(result: { records?: AirtableRecord[] }): AirtableRecord | null {
  const records = result.records
  if (!records || records.length === 0) return null
  return records[0]
}

export async function findRecords(input: {
  config: AirtableConfig
  fetchImpl: typeof fetch
  table: string
  formula: string
}): Promise<AirtableResult & { records?: AirtableRecord[] }> {
  const result = await requestJson({
    config: input.config,
    fetchImpl: input.fetchImpl,
    url: airtableSearchUrl(input.config, input.table, input.formula),
    method: 'GET',
  })
  if (!result.ok) return result
  return { ok: true, records: parseRecords(result.value), value: result.value }
}

export async function createRecord(input: {
  config: AirtableConfig
  fetchImpl: typeof fetch
  table: string
  fields: Record<string, unknown>
}): Promise<AirtableResult> {
  return requestJson({
    config: input.config,
    fetchImpl: input.fetchImpl,
    url: airtableTableUrl(input.config, input.table),
    method: 'POST',
    body: { fields: input.fields },
  })
}

export async function updateRecord(input: {
  config: AirtableConfig
  fetchImpl: typeof fetch
  table: string
  recordId: string
  fields: Record<string, unknown>
  typecast?: boolean
}): Promise<AirtableResult> {
  const base = airtableTableUrl(input.config, input.table)
  return requestJson({
    config: input.config,
    fetchImpl: input.fetchImpl,
    url: `${base}/${encodeURIComponent(input.recordId)}`,
    method: 'PATCH',
    body: { fields: input.fields, ...(input.typecast ? { typecast: true } : {}) },
  })
}
