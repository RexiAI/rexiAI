import type { AdNote, AdNoteFields } from '../../../src/domain/adTypes.js'

import { mapRows, rowToNote, valueList } from './adsRowMapper.js'
import { createSqlClient, type SqlClient } from './sqlClient.js'

export { rowToNote }

export interface AdsStore {
  list(): Promise<AdNote[]>
  get(id: string): Promise<AdNote | null>
  create(input: AdNoteFields): Promise<AdNote>
  update(id: string, input: AdNoteFields): Promise<AdNote | null>
  remove(id: string): Promise<boolean>
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value)
}

const COLUMNS =
  'id, campaign_name, objective, start_date, end_date, audience, placements, ' +
  'budget_daily_cents, spend_cents, impressions, clicks, leads, creative, learnings, ' +
  'created_at, updated_at'

const LIST_SQL = `SELECT ${COLUMNS} FROM ad_notes ORDER BY start_date DESC, created_at DESC`
const GET_SQL = `SELECT ${COLUMNS} FROM ad_notes WHERE id = $1`
const INSERT_SQL =
  'INSERT INTO ad_notes (campaign_name, objective, start_date, end_date, audience, ' +
  'placements, budget_daily_cents, spend_cents, impressions, clicks, leads, creative, learnings) ' +
  'VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) ' +
  `RETURNING ${COLUMNS}`
const UPDATE_SQL =
  'UPDATE ad_notes SET campaign_name = $1, objective = $2, start_date = $3, end_date = $4, ' +
  'audience = $5, placements = $6, budget_daily_cents = $7, spend_cents = $8, ' +
  'impressions = $9, clicks = $10, leads = $11, creative = $12, learnings = $13, ' +
  'updated_at = now() WHERE id = $14 ' +
  `RETURNING ${COLUMNS}`
const DELETE_SQL = 'DELETE FROM ad_notes WHERE id = $1 RETURNING id'

/** Parameterized ($1..$n) ad_notes store over any SqlClient (Neon or fake). */
export function createSqlAdsStore(client: SqlClient): AdsStore {
  return {
    async list() {
      return mapRows(await client.query(LIST_SQL))
    },
    async get(id) {
      if (!isUuid(id)) {
        return null
      }
      return rowToNote((await client.query(GET_SQL, [id]))[0])
    },
    async create(input) {
      const note = rowToNote((await client.query(INSERT_SQL, valueList(input)))[0])
      if (note === null) {
        throw new Error('ad_notes insert returned no row')
      }
      return note
    },
    async update(id, input) {
      if (!isUuid(id)) {
        return null
      }
      const rows = await client.query(UPDATE_SQL, [...valueList(input), id])
      return rowToNote(rows[0])
    },
    async remove(id) {
      if (!isUuid(id)) {
        return false
      }
      const rows = await client.query(DELETE_SQL, [id])
      return rows.length > 0
    },
  }
}

export function createNeonAdsStore(connectionString: string): AdsStore {
  return createSqlAdsStore(createSqlClient(connectionString))
}
