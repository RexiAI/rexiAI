import type { AdNote, AdNoteFields } from '../../../src/domain/adTypes.js'

export function valueList(input: AdNoteFields): unknown[] {
  return [
    input.campaign_name,
    input.objective,
    input.start_date,
    input.end_date,
    input.audience,
    input.placements,
    input.budget_daily_cents,
    input.spend_cents,
    input.impressions,
    input.clicks,
    input.leads,
    input.creative,
    input.learnings,
  ]
}

function textOrEmpty(value: unknown): string {
  return value === null || value === undefined ? '' : String(value)
}

function asNumber(value: unknown): number {
  return typeof value === 'number' ? value : Number(value)
}

function asNumberOrNull(value: unknown): number | null {
  return value === null || value === undefined ? null : asNumber(value)
}

function asDate(value: unknown): string | null {
  if (value === null || value === undefined) {
    return null
  }
  return value instanceof Date ? value.toISOString() : String(value)
}

function asDay(value: unknown): string | null {
  const text = asDate(value)
  return text === null ? null : text.slice(0, 10)
}

export function rowToNote(raw: unknown): AdNote | null {
  if (typeof raw !== 'object' || raw === null) {
    return null
  }
  const row = raw as Record<string, unknown>
  return {
    id: textOrEmpty(row['id']),
    campaign_name: textOrEmpty(row['campaign_name']),
    objective: textOrEmpty(row['objective']) as AdNoteFields['objective'],
    start_date: textOrEmpty(asDay(row['start_date'])),
    end_date: asDay(row['end_date']),
    audience: textOrEmpty(row['audience']),
    placements: textOrEmpty(row['placements']),
    budget_daily_cents: asNumberOrNull(row['budget_daily_cents']),
    spend_cents: asNumber(row['spend_cents']),
    impressions: asNumber(row['impressions']),
    clicks: asNumber(row['clicks']),
    leads: asNumber(row['leads']),
    creative: textOrEmpty(row['creative']),
    learnings: textOrEmpty(row['learnings']),
    created_at: textOrEmpty(asDate(row['created_at'])),
    updated_at: textOrEmpty(asDate(row['updated_at'])),
  }
}

export function mapRows(rows: unknown[]): AdNote[] {
  const notes: AdNote[] = []
  for (const row of rows) {
    const note = rowToNote(row)
    if (note) {
      notes.push(note)
    }
  }
  return notes
}
