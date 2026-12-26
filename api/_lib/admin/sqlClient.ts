import { neon } from '@neondatabase/serverless'

/** Minimal query surface so tests can inject a fake client. */
export interface SqlClient {
  query(text: string, params?: unknown[]): Promise<unknown[]>
}

export function createSqlClient(connectionString: string): SqlClient {
  const sql = neon(connectionString)
  return {
    async query(text, params) {
      const rows = await sql.query(text, params ? [...params] : [])
      return Array.isArray(rows) ? (rows as unknown[]) : []
    },
  }
}
