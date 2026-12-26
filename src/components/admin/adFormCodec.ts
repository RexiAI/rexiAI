import type { AdNote, AdNoteFields, AdObjective } from '../../domain/adTypes'

export interface AdFormValues {
  campaign_name: string
  objective: AdObjective
  start_date: string
  end_date: string
  audience: string
  placements: string
  budget_daily_eur: string
  spend_eur: string
  impressions: string
  clicks: string
  leads: string
  creative: string
  learnings: string
}

function centsToInput(cents: number | null): string {
  if (cents === null) {
    return ''
  }
  return (cents / 100).toFixed(2).replace('.', ',')
}

export function noteToFormValues(note: AdNote | null): AdFormValues {
  if (!note) {
    return {
      campaign_name: '',
      objective: 'LEADS',
      start_date: '',
      end_date: '',
      audience: '',
      placements: '',
      budget_daily_eur: '',
      spend_eur: '',
      impressions: '0',
      clicks: '0',
      leads: '0',
      creative: '',
      learnings: '',
    }
  }
  return {
    campaign_name: note.campaign_name,
    objective: note.objective,
    start_date: note.start_date,
    end_date: note.end_date ?? '',
    audience: note.audience,
    placements: note.placements,
    budget_daily_eur: centsToInput(note.budget_daily_cents),
    spend_eur: centsToInput(note.spend_cents),
    impressions: String(note.impressions),
    clicks: String(note.clicks),
    leads: String(note.leads),
    creative: note.creative,
    learnings: note.learnings,
  }
}

export function parseEurToCents(raw: string): number {
  const trimmed = raw.trim().replace(',', '.')
  if (!trimmed) {
    return Number.NaN
  }
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? Math.round(parsed * 100) : Number.NaN
}

function parseOptionalEurToCents(raw: string): number | null {
  return raw.trim() === '' ? null : parseEurToCents(raw)
}

function parseIntField(raw: string): number {
  const trimmed = raw.trim()
  if (!trimmed) {
    return 0
  }
  return Number(trimmed)
}

export function formValuesToFields(values: AdFormValues): AdNoteFields {
  return {
    campaign_name: values.campaign_name,
    objective: values.objective,
    start_date: values.start_date,
    end_date: values.end_date.trim() || null,
    audience: values.audience,
    placements: values.placements,
    budget_daily_cents: parseOptionalEurToCents(values.budget_daily_eur),
    spend_cents: parseEurToCents(values.spend_eur),
    impressions: parseIntField(values.impressions),
    clicks: parseIntField(values.clicks),
    leads: parseIntField(values.leads),
    creative: values.creative,
    learnings: values.learnings,
  }
}
