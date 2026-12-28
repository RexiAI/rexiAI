import type { ConsumerRegistry, OutboxConsumer } from '../outboxPolicy.js'
import type { DedupStore } from '../store.js'

import { createAirtableConsumers } from './airtable.js'
import { createMetaCapiConsumers } from './metaCapi.js'
import { createResendConsumers } from './resend.js'

export interface ConsumerDeps {
  dedupStore: DedupStore
  fetchImpl?: typeof fetch
}

export function createDefaultConsumers(deps: ConsumerDeps): ConsumerRegistry {
  return {
    ...createResendConsumers(deps),
    ...createAirtableConsumers(deps),
    ...createMetaCapiConsumers(deps),
  } as ConsumerRegistry
}

export type { OutboxConsumer }
