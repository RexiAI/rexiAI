import { collectAdNoteErrors, type NoteDraft } from './adNoteRules.js'
import type { AdNoteFields, AdObjective } from './adTypes.js'

export type AdNoteValidation =
  { ok: true; value: AdNoteFields } | { ok: false; fields: Record<string, string> }

const PATCH_KEYS = [
  'campaign_name',
  'objective',
  'start_date',
  'end_date',
  'audience',
  'placements',
  'budget_daily_cents',
  'spend_cents',
  'impressions',
  'clicks',
  'leads',
  'creative',
  'learnings',
] as const

function emptyDraft(): NoteDraft {
  return {
    campaign_name: '',
    objective: '',
    start_date: '',
    end_date: null,
    audience: '',
    placements: '',
    budget_daily_cents: null,
    spend_cents: Number.NaN,
    impressions: 0,
    clicks: 0,
    leads: 0,
    creative: '',
    learnings: '',
  }
}

function applyPatch(draft: NoteDraft, raw: Record<string, unknown>): NoteDraft {
  const next = { ...draft } as unknown as Record<string, unknown>
  for (const key of PATCH_KEYS) {
    if (key in raw) {
      next[key] = raw[key]
    }
  }
  return next as unknown as NoteDraft
}

export function isAdRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function toFields(draft: NoteDraft): AdNoteFields {
  return {
    campaign_name: draft.campaign_name as string,
    objective: draft.objective as AdObjective,
    start_date: draft.start_date as string,
    end_date: draft.end_date as string | null,
    audience: draft.audience as string,
    placements: draft.placements as string,
    budget_daily_cents: draft.budget_daily_cents as number | null,
    spend_cents: draft.spend_cents as number,
    impressions: draft.impressions as number,
    clicks: draft.clicks as number,
    leads: draft.leads as number,
    creative: draft.creative as string,
    learnings: draft.learnings as string,
  }
}

/**
 * Validate an ad-note payload. `existing` is the stored note for a PUT patch:
 * provided keys override it before the whole record is validated. Returns the
 * typed field set or per-field messages (AC-031-52..AC-031-54).
 */
export function validateAdNote(raw: unknown, existing?: AdNoteFields): AdNoteValidation {
  if (!isAdRecord(raw)) {
    return { ok: false, fields: { form: 'Payload inválido' } }
  }
  const base: NoteDraft = existing ? { ...existing } : emptyDraft()
  const draft = applyPatch(base, raw)
  const fields = collectAdNoteErrors(draft)
  if (Object.keys(fields).length > 0) {
    return { ok: false, fields }
  }
  return { ok: true, value: toFields(draft) }
}
