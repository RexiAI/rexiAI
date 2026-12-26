import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { createSqlAdsStore } from '../../api/_lib/admin/adsStore'
import type { SqlClient } from '../../api/_lib/admin/sqlClient'
import type { AdNoteFields } from '../domain/adTypes'

const MIGRATION = 'db/migrations/001-create-ad-notes.sql'

function migrationSql(): string {
  return readFileSync(path.join(process.cwd(), MIGRATION), 'utf8')
}

const BASE_NOTE: AdNoteFields = {
  campaign_name: 'Base',
  objective: 'LEADS',
  start_date: '2027-01-01',
  end_date: null,
  audience: '',
  placements: '',
  budget_daily_cents: null,
  spend_cents: 1000,
  impressions: 100,
  clicks: 10,
  leads: 1,
  creative: '',
  learnings: '',
}

interface FakeDb {
  client: SqlClient
  queries: Array<{ text: string; params: unknown[] }>
  tableExists(): boolean
  rows(): Array<Record<string, unknown>>
}

type DbRow = Record<string, unknown>

function rowFromParams(id: string, params: unknown[]): DbRow {
  return {
    id,
    campaign_name: params[0],
    objective: params[1],
    start_date: params[2],
    end_date: params[3],
    audience: params[4],
    placements: params[5],
    budget_daily_cents: params[6],
    spend_cents: params[7],
    impressions: params[8],
    clicks: params[9],
    leads: params[10],
    creative: params[11],
    learnings: params[12],
    created_at: '2027-01-01T00:00:00.000Z',
    updated_at: '2027-01-01T00:00:00.000Z',
  }
}

function selectRows(table: DbRow[], text: string, params: unknown[]): DbRow[] {
  if (text.includes('WHERE id = $1')) {
    return table.filter((row) => row['id'] === params[0])
  }
  return [...table].sort((a, b) => String(b['start_date']).localeCompare(String(a['start_date'])))
}

function updateRow(table: DbRow[], params: unknown[]): DbRow[] {
  const row = table.find((r) => r['id'] === params[13])
  if (!row) {
    return []
  }
  Object.assign(row, rowFromParams(String(row['id']), params), {
    updated_at: '2027-01-02T00:00:00.000Z',
  })
  return [row]
}

function deleteRow(table: DbRow[], params: unknown[]): DbRow[] {
  const index = table.findIndex((r) => r['id'] === params[0])
  if (index === -1) {
    return []
  }
  const [removed] = table.splice(index, 1)
  return [{ id: removed?.['id'] }]
}

function dispatchFakeQuery(
  table: DbRow[],
  text: string,
  params: unknown[],
  nextId: () => number
): DbRow[] {
  if (text.startsWith('INSERT INTO ad_notes')) {
    const id = `00000000-0000-4000-8000-${String(nextId()).padStart(12, '0')}`
    const row = rowFromParams(id, params)
    table.push(row)
    return [row]
  }
  if (text.startsWith('SELECT')) {
    return selectRows(table, text, params)
  }
  if (text.startsWith('UPDATE ad_notes')) {
    return updateRow(table, params)
  }
  if (text.startsWith('DELETE FROM ad_notes')) {
    return deleteRow(table, params)
  }
  throw new Error(`unexpected query: ${text}`)
}

function createFakeDb(): FakeDb {
  const tables = new Map<string, DbRow[]>([['ad_notes', []]])
  const queries: Array<{ text: string; params: unknown[] }> = []
  let seq = 1

  const client: SqlClient = {
    async query(text, params = []) {
      queries.push({ text, params: [...params] })
      const table = tables.get('ad_notes')
      if (!table) {
        throw new Error('relation "ad_notes" does not exist')
      }
      return dispatchFakeQuery(table, text, params, () => seq++)
    },
  }

  return {
    client,
    queries,
    tableExists: () => tables.has('ad_notes'),
    rows: () => tables.get('ad_notes') ?? [],
  }
}

describe('AC-031 Task 9 — Postgres foundation', () => {
  it('AC-031-47: migration creates ad_notes with the required columns and CHECKs', () => {
    const sql = migrationSql()
    expect(sql).toMatch(/CREATE TABLE IF NOT EXISTS ad_notes/i)
    const columns = [
      'id',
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
      'created_at',
      'updated_at',
    ]
    for (const column of columns) {
      expect(sql).toMatch(new RegExp(`\\b${column}\\b`))
    }
    expect(sql).toMatch(
      /spend_cents\s+integer\s+NOT NULL\s+CHECK\s*\(\s*spend_cents\s*>=\s*0\s*\)/i
    )
    expect(sql).toMatch(/CHECK\s*\(\s*clicks\s*<=\s*impressions\s*\)/i)
  })

  it('AC-031-48: malicious input is stored verbatim and ad_notes still exists', async () => {
    const fake = createFakeDb()
    const store = createSqlAdsStore(fake.client)
    const hostile = "x'); DROP TABLE ad_notes;--"

    await store.create({ ...BASE_NOTE, campaign_name: hostile })
    const listed = await store.list()

    expect(listed).toHaveLength(1)
    expect(listed[0]?.campaign_name).toBe(hostile)
    expect(fake.tableExists()).toBe(true)

    // Every statement uses $n placeholders; the hostile value travels only in
    // the parameter array, never inside the SQL text.
    for (const query of fake.queries) {
      expect(query.text).not.toContain('DROP TABLE')
      expect(query.text).not.toContain(hostile)
    }
    const insert = fake.queries.find((q) => q.text.startsWith('INSERT'))
    expect(insert?.text).toContain('$1')
    expect(insert?.params[0]).toBe(hostile)
  })
})
