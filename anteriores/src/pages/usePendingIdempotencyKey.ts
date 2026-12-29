import { useRef } from 'react'

import { createIdempotencyKey } from '../domain/idempotencyKey'

/** Holds the pending attempt's Idempotency-Key across retries of that attempt. */
export function usePendingIdempotencyKey() {
  const pending = useRef<string | null>(null)
  return {
    keyForAttempt(): string {
      if (pending.current === null) {
        pending.current = createIdempotencyKey()
      }
      return pending.current
    },
    settle(ok: boolean): void {
      if (ok) {
        pending.current = null
      }
    },
  }
}
