import type { DeliverySqlClient } from './postgresClient.js'
import { DEDUP_CHECK_SQL, DEDUP_MARK_SQL } from './postgresSql.js'
import type { DedupStore } from './store.js'

export type { DedupStore }

export interface MemoryDedupStore extends DedupStore {
  readonly processed: Set<string>
}

function pairKey(consumer: string, idempotencyKey: string): string {
  return `${consumer}|${idempotencyKey}`
}

export function createMemoryDedupStore(): MemoryDedupStore {
  const processed = new Set<string>()
  return {
    processed,
    async alreadyProcessed(consumer, idempotencyKey) {
      return processed.has(pairKey(consumer, idempotencyKey))
    },
    async markProcessed(consumer, idempotencyKey) {
      processed.add(pairKey(consumer, idempotencyKey))
    },
  }
}

export function createSqlDedupStore(client: DeliverySqlClient): DedupStore {
  return {
    async alreadyProcessed(consumer, idempotencyKey) {
      const rows = await client.query(DEDUP_CHECK_SQL, [consumer, idempotencyKey])
      return rows.length > 0
    },
    async markProcessed(consumer, idempotencyKey) {
      await client.query(DEDUP_MARK_SQL, [consumer, idempotencyKey])
    },
  }
}
