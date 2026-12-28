import { envValue } from '../admin/env.js'

import { createMemoryDedupStore, createSqlDedupStore, type DedupStore } from './dedupStore.js'
import { createNeonSqlClient } from './postgresClient.js'
import { createPostgresDeliveryStore } from './postgresStore.js'
import type { DeliveryStore } from './store.js'

/** Returns null when DATABASE_URL is unset or blank; never guesses a store. */
export function createDeliveryStoreFromEnv(): DeliveryStore | null {
  const url = envValue('DATABASE_URL')
  if (!url) return null
  return createPostgresDeliveryStore(url)
}

export function createDedupStoreFromEnv(): DedupStore {
  const url = envValue('DATABASE_URL')
  if (!url) return createMemoryDedupStore()
  return createSqlDedupStore(createNeonSqlClient(url))
}
