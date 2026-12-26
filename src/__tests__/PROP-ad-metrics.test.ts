// Property tests for ad metrics + monthly aggregation (spec 031 Task 10/12).
import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'

import { formatCents, formatPercent } from '../domain/adFormat'
import { computeMetrics } from '../domain/adMetrics'
import { summarizeByMonth } from '../domain/adSummary'

const nonNegativeInt = fc.integer({ min: 0, max: 10_000_000 })

const noteArb = fc.record({
  start_date: fc.constantFrom('2027-01-05', '2027-01-20', '2027-03-01'),
  spend_cents: nonNegativeInt,
  impressions: nonNegativeInt,
  clicks: nonNegativeInt,
  leads: nonNegativeInt,
})

describe('PROP ad metrics invariants', () => {
  it('every ratio is null exactly when its denominator is zero, else non-negative', () => {
    fc.assert(
      fc.property(
        nonNegativeInt,
        nonNegativeInt,
        nonNegativeInt,
        nonNegativeInt,
        (spend, impressions, clicks, leads) => {
          const metrics = computeMetrics({ spend_cents: spend, impressions, clicks, leads })
          expect(metrics.ctr === null).toBe(impressions === 0)
          expect(metrics.cpcCents === null).toBe(clicks === 0)
          expect(metrics.cpmCents === null).toBe(impressions === 0)
          expect(metrics.cplCents === null).toBe(leads === 0)
          for (const value of [metrics.ctr, metrics.cpcCents, metrics.cpmCents, metrics.cplCents]) {
            if (value !== null) {
              expect(value).toBeGreaterThanOrEqual(0)
            }
          }
        }
      ),
      { numRuns: 80 }
    )
  })

  it('formats cents with exactly two decimals', () => {
    fc.assert(
      fc.property(nonNegativeInt, (cents) => {
        const formatted = formatCents(cents).replace(/\u00a0/g, ' ')
        expect(formatted).toMatch(/^\d[\d.]*,\d{2} €$/)
      }),
      { numRuns: 60 }
    )
  })

  it('formats non-null percentages with two decimals and a space before %', () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1000, noNaN: true }), (percent) => {
        const formatted = formatPercent(percent).replace(/\u00a0/g, ' ')
        expect(formatted).toMatch(/^\d[\d.]*,\d{2} %$/)
      }),
      { numRuns: 60 }
    )
  })

  it('monthly summary totals equal the sum of notes and ratios come from totals', () => {
    fc.assert(
      fc.property(fc.array(noteArb, { maxLength: 12 }), (notes) => {
        const rows = summarizeByMonth(notes)
        const totalSpend = notes.reduce((sum, n) => sum + n.spend_cents, 0)
        const rowSpend = rows.reduce((sum, r) => sum + r.spend_cents, 0)
        expect(rowSpend).toBe(totalSpend)
        for (const row of rows) {
          expect(row.metrics).toEqual(
            computeMetrics({
              spend_cents: row.spend_cents,
              impressions: row.impressions,
              clicks: row.clicks,
              leads: row.leads,
            })
          )
        }
        // One row per distinct month, no empty months.
        expect(rows.length).toBe(new Set(notes.map((n) => n.start_date.slice(0, 7))).size)
      }),
      { numRuns: 60 }
    )
  })
})
