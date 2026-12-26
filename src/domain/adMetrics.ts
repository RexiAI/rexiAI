import type { AdNoteFields } from './adTypes.js'

export interface AdMetrics {
  ctr: number | null
  cpcCents: number | null
  cpmCents: number | null
  cplCents: number | null
}

export type MetricSource = Pick<AdNoteFields, 'spend_cents' | 'impressions' | 'clicks' | 'leads'>

function ratio(numerator: number, denominator: number, multiplier: number): number | null {
  if (denominator === 0) {
    return null
  }
  return (numerator / denominator) * multiplier
}

/**
 * Campaign metrics from one ad note. A zero denominator yields null (rendered
 * as "—"), never NaN or Infinity:
 *   CTR = clicks / impressions * 100
 *   CPC = spend / clicks          (cents)
 *   CPM = spend / impressions * 1000 (cents)
 *   CPL = spend / leads           (cents)
 */
export function computeMetrics(note: MetricSource): AdMetrics {
  return {
    ctr: ratio(note.clicks, note.impressions, 100),
    cpcCents: ratio(note.spend_cents, note.clicks, 1),
    cpmCents: ratio(note.spend_cents, note.impressions, 1000),
    cplCents: ratio(note.spend_cents, note.leads, 1),
  }
}
