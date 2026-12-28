import { envValue } from '../admin/env.js'

import type { DeadLetterNotice } from './store.js'

export interface AlertDeps {
  fetchImpl?: typeof fetch
}

/**
 * Structured dead-letter alert: logs ids/counts only (no payload, PII or
 * secrets) and optionally POSTs the bounded body. An alert delivery failure
 * never reverts the dead-letter state.
 */
export async function alertDeadLetter(
  notice: DeadLetterNotice,
  deps: AlertDeps = {}
): Promise<void> {
  const body = {
    event_id: notice.eventId,
    event_type: notice.eventType,
    attempts: notice.attempts,
    last_error_code: notice.lastError,
  }
  // eslint-disable-next-line no-console
  console.error(`[outbox-alert] ${JSON.stringify(body)}`)
  const url = envValue('OUTBOX_ALERT_WEBHOOK_URL')
  if (!url) return
  const fetchImpl = deps.fetchImpl ?? fetch
  try {
    await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch {
    // alert failure is contained: dead-letter state is already committed
  }
}
