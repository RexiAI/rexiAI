import type { DeliveryOutcome, OutboxConsumer } from '../outboxPolicy.js'
import type { OutboxTopic } from '../types.js'

import { readAirtableConfig } from './airtableConfig.js'
import { contactJob, CRM_NOT_CONFIGURED, type JobContext } from './airtableContacts.js'
import { bookingJob, opportunityJob } from './airtableJobs.js'

function runner(
  handler: (ctx: JobContext) => Promise<DeliveryOutcome>,
  fetchImpl?: typeof fetch
): OutboxConsumer {
  return async (job) => {
    const config = readAirtableConfig()
    if (!config) return CRM_NOT_CONFIGURED
    return handler({ config, fetchImpl: fetchImpl ?? fetch, job })
  }
}

export function createAirtableConsumers(deps: {
  fetchImpl?: typeof fetch
}): Partial<Record<OutboxTopic, OutboxConsumer>> {
  return {
    'crm.contact': runner(contactJob, deps.fetchImpl),
    'crm.opportunity': runner(opportunityJob, deps.fetchImpl),
    'crm.booking': runner(bookingJob, deps.fetchImpl),
  }
}
