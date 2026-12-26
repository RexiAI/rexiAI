import { AD_OBJECTIVES, type AdObjective } from './adTypes.js'

export interface NoteDraft {
  campaign_name: unknown
  objective: unknown
  start_date: unknown
  end_date: unknown
  audience: unknown
  placements: unknown
  budget_daily_cents: unknown
  spend_cents: unknown
  impressions: unknown
  clicks: unknown
  leads: unknown
  creative: unknown
  learnings: unknown
}

function textError(value: unknown, maxLength: number, required: boolean): string | undefined {
  if (typeof value !== 'string') {
    return 'Texto inválido'
  }
  if (required && value.trim().length === 0) {
    return 'Requerido'
  }
  return value.length > maxLength ? `Máximo ${maxLength} caracteres` : undefined
}

function intError(value: unknown, min: number): string | undefined {
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    return 'Número entero inválido'
  }
  return value < min ? `Mínimo ${min}` : undefined
}

function nullableIntError(value: unknown, min: number): string | undefined {
  return value === null ? undefined : intError(value, min)
}

function dateError(value: unknown): string | undefined {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return 'Fecha inválida'
  }
  const date = new Date(`${value}T00:00:00.000Z`)
  if (Number.isNaN(date.getTime())) {
    return 'Fecha inválida'
  }
  return date.toISOString().slice(0, 10) === value ? undefined : 'Fecha inválida'
}

function endBeforeStartError(draft: NoteDraft): string | undefined {
  if (typeof draft.start_date !== 'string' || typeof draft.end_date !== 'string') {
    return undefined
  }
  return draft.end_date < draft.start_date
    ? 'Debe ser igual o posterior a la fecha de inicio'
    : undefined
}

function clicksAboveImpressionsError(draft: NoteDraft): string | undefined {
  if (typeof draft.clicks !== 'number' || typeof draft.impressions !== 'number') {
    return undefined
  }
  return draft.clicks > draft.impressions ? 'No puede superar las impresiones' : undefined
}

function setIfError(fields: Record<string, string>, name: string, error: string | undefined): void {
  if (error) {
    fields[name] = error
  }
}

export function collectAdNoteErrors(draft: NoteDraft): Record<string, string> {
  const fields: Record<string, string> = {}
  setIfError(fields, 'campaign_name', textError(draft.campaign_name, 120, true))
  setIfError(fields, 'audience', textError(draft.audience, 500, false))
  setIfError(fields, 'placements', textError(draft.placements, 200, false))
  setIfError(fields, 'creative', textError(draft.creative, 500, false))
  setIfError(fields, 'learnings', textError(draft.learnings, 2000, false))
  setIfError(fields, 'spend_cents', intError(draft.spend_cents, 0))
  setIfError(fields, 'impressions', intError(draft.impressions, 0))
  setIfError(fields, 'clicks', intError(draft.clicks, 0))
  setIfError(fields, 'leads', intError(draft.leads, 0))
  setIfError(fields, 'budget_daily_cents', nullableIntError(draft.budget_daily_cents, 0))
  const objectiveErr = AD_OBJECTIVES.includes(draft.objective as AdObjective)
    ? undefined
    : 'Objetivo inválido'
  setIfError(fields, 'objective', objectiveErr)
  setIfError(fields, 'start_date', dateError(draft.start_date))
  setIfError(fields, 'end_date', draft.end_date === null ? undefined : dateError(draft.end_date))
  setIfError(fields, 'end_date', endBeforeStartError(draft))
  setIfError(fields, 'clicks', clicksAboveImpressionsError(draft))
  return fields
}
