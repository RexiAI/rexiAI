import { alertDeadLetter } from './alert.js'
import { backoffDelaySeconds, MAX_ATTEMPTS } from './outboxPolicy.js'
import type { DeadLetterNotice, DeliveryStore } from './store.js'

type AlertFn = (notice: DeadLetterNotice) => void | Promise<void>

export async function recoverExpiredLeases(
  store: DeliveryStore,
  now: Date,
  alert: AlertFn = alertDeadLetter
): Promise<number> {
  const result = await store.releaseExpiredLeases(now, {
    maxAttempts: MAX_ATTEMPTS,
    backoffMs: (attempts) => backoffDelaySeconds(attempts, () => 0) * 1000,
    onDeadLetter: alert,
  })
  return result.released
}
