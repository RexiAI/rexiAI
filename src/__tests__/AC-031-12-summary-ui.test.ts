import { cleanup, render, screen } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import { SummaryTab } from '../components/admin/SummaryTab'
import type { AdNote } from '../domain/adTypes'

function makeNote(
  partial: Partial<AdNote> & Pick<AdNote, 'id' | 'start_date' | 'spend_cents'>
): AdNote {
  return {
    campaign_name: 'Campaña',
    objective: 'LEADS',
    end_date: null,
    audience: '',
    placements: '',
    budget_daily_cents: null,
    impressions: 0,
    clicks: 0,
    leads: 0,
    creative: '',
    learnings: '',
    created_at: '2027-01-01T00:00:00.000Z',
    updated_at: '2027-01-01T00:00:00.000Z',
    ...partial,
  }
}

describe('AC-031 Task 12 — Resumen monthly summary tab', () => {
  afterEach(() => {
    cleanup()
  })

  it('AC-031-63: computes monthly ratios from totals rather than averaged ratios', () => {
    const notes: AdNote[] = [
      makeNote({
        id: '1',
        start_date: '2027-01-05',
        spend_cents: 10000,
        impressions: 10000,
        clicks: 100,
        leads: 2,
      }),
      makeNote({
        id: '2',
        start_date: '2027-01-20',
        spend_cents: 20000,
        impressions: 30000,
        clicks: 160,
        leads: 8,
      }),
    ]

    render(createElement(SummaryTab, { notes }))

    const row = screen.getByRole('row', { name: /enero de 2027/i })
    const text = row.textContent ?? ''
    expect(text).toContain('300,00')
    expect(text).toContain('0,65 %')
    expect(text).toContain('1,15')
    expect(text).toContain('7,50')
    expect(text).toContain('30,00')
  })

  it('AC-031-64: omits months without notes', () => {
    const notes: AdNote[] = [
      makeNote({
        id: '1',
        start_date: '2027-01-10',
        spend_cents: 10000,
        impressions: 1000,
        clicks: 10,
        leads: 1,
      }),
      makeNote({
        id: '2',
        start_date: '2027-03-10',
        spend_cents: 20000,
        impressions: 2000,
        clicks: 20,
        leads: 2,
      }),
    ]

    render(createElement(SummaryTab, { notes }))

    const rows = screen.getAllByRole('row')
    // 1 header row + 2 data rows (January and March)
    expect(rows).toHaveLength(3)
    expect(rows[1]?.textContent).toMatch(/enero de 2027/i)
    expect(rows[2]?.textContent).toMatch(/marzo de 2027/i)
  })

  it('AC-031-65: renders empty state and no table when there are no notes', () => {
    render(createElement(SummaryTab, { notes: [] }))

    expect(screen.queryByRole('table')).toBeNull()
    expect(screen.getByText(/no hay datos/i)).toBeTruthy()
  })
})
