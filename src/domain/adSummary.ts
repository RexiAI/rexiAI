import { computeMetrics, type AdMetrics } from './adMetrics.js'
import type { AdNoteFields } from './adTypes.js'

export interface MonthlySummaryRow {
  month: string
  spend_cents: number
  impressions: number
  clicks: number
  leads: number
  metrics: AdMetrics
}

interface Totals {
  spend_cents: number
  impressions: number
  clicks: number
  leads: number
}

type SummarySource = Pick<
  AdNoteFields,
  'start_date' | 'spend_cents' | 'impressions' | 'clicks' | 'leads'
>

function addToTotals(totals: Totals, note: SummarySource): Totals {
  return {
    spend_cents: totals.spend_cents + note.spend_cents,
    impressions: totals.impressions + note.impressions,
    clicks: totals.clicks + note.clicks,
    leads: totals.leads + note.leads,
  }
}

/**
 * Aggregate notes by calendar month of `start_date`. Ratios are computed from
 * the month's totals, never averaged from per-note ratios (AC-031-63).
 * Months with no notes do not appear (AC-031-64).
 */
export function summarizeByMonth(notes: readonly SummarySource[]): MonthlySummaryRow[] {
  const groups = new Map<string, Totals>()
  for (const note of notes) {
    const month = note.start_date.slice(0, 7)
    const current = groups.get(month)
    groups.set(
      month,
      addToTotals(current ?? { spend_cents: 0, impressions: 0, clicks: 0, leads: 0 }, note)
    )
  }
  const rows: MonthlySummaryRow[] = []
  for (const [month, totals] of groups) {
    rows.push({ month, ...totals, metrics: computeMetrics(totals) })
  }
  return rows.sort((a, b) => a.month.localeCompare(b.month))
}
