import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { handleAds } from '../../api/_lib/admin/ads'
import { formatCents, formatMetricCents, formatPercent } from '../domain/adFormat'
import { computeMetrics } from '../domain/adMetrics'
import { validateAdNote } from '../domain/adNoteValidation'
import type { AdNote } from '../domain/adTypes'
import { createSession } from '../domain/adminSession'

import { createMockRes, setAdminEnv, TEST_ORIGIN, TEST_SESSION_SECRET } from './adminApiHarness'

const normalize = (value: string) => value.replace(/\u00a0/g, ' ')
const originalEnv = { ...process.env }

function cookieHeader(): Record<string, string> {
  const token = createSession('admin', TEST_SESSION_SECRET, Date.now())
  return { cookie: `admin_session=${token}` }
}

function fakeStore() {
  const notes: AdNote[] = []
  return {
    notes,
    store: {
      async list() {
        return notes
      },
      async get(id: string) {
        return notes.find((n) => n.id === id) ?? null
      },
      async create(
        input: AdNote['campaign_name'] extends string
          ? import('../domain/adTypes').AdNoteFields
          : never
      ) {
        const note: AdNote = {
          ...input,
          id: '00000000-0000-4000-8000-000000000001',
          created_at: '2027-01-01T00:00:00.000Z',
          updated_at: '2027-01-01T00:00:00.000Z',
        }
        notes.push(note)
        return note
      },
      async update() {
        return null
      },
      async remove() {
        return false
      },
    },
  }
}

async function postAds(body: unknown) {
  setAdminEnv({ DATABASE_URL: 'postgres://test' })
  const { store } = fakeStore()
  const { res, captured } = createMockRes()
  await handleAds(
    {
      method: 'POST',
      headers: { ...cookieHeader(), ...TEST_ORIGIN },
      body,
    },
    res,
    { store }
  )
  return captured
}

describe('AC-031 Task 10 — ad note metrics and validation', () => {
  beforeEach(() => {
    setAdminEnv()
  })

  afterEach(() => {
    process.env = { ...originalEnv }
  })

  it('AC-031-49: metrics from a real-life campaign', () => {
    const metrics = computeMetrics({
      spend_cents: 31000,
      impressions: 42000,
      clicks: 610,
      leads: 18,
    })
    expect(normalize(formatPercent(metrics.ctr))).toBe('1,45 %')
    expect(normalize(formatMetricCents(metrics.cpcCents))).toBe('0,51 €')
    expect(normalize(formatMetricCents(metrics.cpmCents))).toBe('7,38 €')
    expect(normalize(formatMetricCents(metrics.cplCents))).toBe('17,22 €')
  })

  it('AC-031-50: zero leads yields null CPL rendered as —', () => {
    const metrics = computeMetrics({ spend_cents: 5000, impressions: 1000, clicks: 40, leads: 0 })
    expect(metrics.cplCents).toBeNull()
    expect(formatMetricCents(metrics.cplCents)).toBe('—')
  })

  it('AC-031-51: zero impressions yields null CTR, CPC and CPM', () => {
    const metrics = computeMetrics({ spend_cents: 5000, impressions: 0, clicks: 0, leads: 2 })
    expect(metrics.ctr).toBeNull()
    expect(metrics.cpcCents).toBeNull()
    expect(metrics.cpmCents).toBeNull()
  })

  it('AC-031-52: clicks above impressions is rejected with fields.clicks', async () => {
    const captured = await postAds({
      campaign_name: 'Campaña',
      objective: 'LEADS',
      start_date: '2027-01-01',
      spend_cents: 1000,
      impressions: 100,
      clicks: 150,
    })
    expect(captured.status).toBe(400)
    const body = captured.body as { error: { code: string; fields: Record<string, string> } }
    expect(body.error.code).toBe('VALIDATION_ERROR')
    expect(body.error.fields['clicks']).toBeTruthy()

    const direct = validateAdNote({
      campaign_name: 'Campaña',
      objective: 'LEADS',
      start_date: '2027-01-01',
      spend_cents: 1000,
      impressions: 100,
      clicks: 150,
    })
    expect(direct.ok).toBe(false)
  })

  it('AC-031-53: end date before start date is rejected with fields.end_date', async () => {
    const captured = await postAds({
      campaign_name: 'Campaña',
      objective: 'LEADS',
      start_date: '2027-01-31',
      end_date: '2027-01-01',
      spend_cents: 1000,
    })
    expect(captured.status).toBe(400)
    const body = captured.body as { error: { code: string; fields: Record<string, string> } }
    expect(body.error.code).toBe('VALIDATION_ERROR')
    expect(body.error.fields['end_date']).toBeTruthy()
  })

  it('AC-031-54: empty campaign name is rejected with fields.campaign_name', async () => {
    const captured = await postAds({
      campaign_name: '',
      objective: 'LEADS',
      start_date: '2027-01-01',
      spend_cents: 1000,
    })
    expect(captured.status).toBe(400)
    const body = captured.body as { error: { code: string; fields: Record<string, string> } }
    expect(body.error.code).toBe('VALIDATION_ERROR')
    expect(body.error.fields['campaign_name']).toBeTruthy()
  })

  it('AC-031-55: cents are never rounded to whole euros', () => {
    expect(normalize(formatCents(1999))).toBe('19,99 €')
  })
})
