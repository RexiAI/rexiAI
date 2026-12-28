import { neon } from '@neondatabase/serverless'

import type { Row } from './postgresRows.js'

export interface SqlQuery {
  text: string
  params?: unknown[]
}

export interface DeliverySqlClient {
  query(text: string, params?: unknown[]): Promise<Row[]>
  transaction?(queries: SqlQuery[]): Promise<Row[][]>
}

function asRows(result: unknown): Row[] {
  return Array.isArray(result) ? (result as Row[]) : []
}

interface NeonTx {
  query(text: string, params: unknown[]): Promise<unknown>
}

type NeonTransaction = (build: (txn: NeonTx) => Promise<unknown>[]) => Promise<unknown[]>

export function createNeonSqlClient(connectionString: string): DeliverySqlClient {
  const sql = neon(connectionString)
  return {
    async query(text, params) {
      return asRows(await sql.query(text, params ?? []))
    },
    async transaction(queries) {
      const run = sql.transaction as unknown as NeonTransaction
      const results = await run((txn) => queries.map((q) => txn.query(q.text, q.params ?? [])))
      return results.map(asRows)
    },
  }
}
