import { envValue } from '../admin/env.js'

import { createMemoryDedupStore, createSqlDedupStore, type DedupStore } from './dedupStore.js'
import { createNeonSqlClient } from './postgresClient.js'
import { createPostgresDeliveryStore } from './postgresStore.js'
import type { DeliveryStore } from './store.js'

/** Delivery uses its isolated database first; DATABASE_URL remains the admin DB/fallback. */
function deliveryDatabaseUrl(): string | null {
  return envValue('DELIVERY_DATABASE_URL') || envValue('DATABASE_URL')
}

/** Returns null when no delivery or fallback DATABASE_URL is set; never guesses a store. */
export function createDeliveryStoreFromEnv(): DeliveryStore | null {
  const url = deliveryDatabaseUrl()
  if (!url) return null
  return createPostgresDeliveryStore(url)
}

export function createDedupStoreFromEnv(): DedupStore {
  const url = deliveryDatabaseUrl()
  if (!url) return createMemoryDedupStore()
  return createSqlDedupStore(createNeonSqlClient(url))
}
