import type { DeliveryOutcome } from './outboxPolicy.js'

const PERMANENT_HTTP_STATUSES = new Set([400, 422])

/** Provider error classification shared by every outbox consumer. */
export function classifyHttpStatus(status: number): DeliveryOutcome {
  if (status >= 200 && status < 300) return { ok: true }
  const permanent = PERMANENT_HTTP_STATUSES.has(status)
  return {
    ok: false,
    classification: permanent ? 'permanent' : 'transient',
    code: `HTTP_${status}`,
  }
}

export function responseStatus(response: Response): number {
  if (typeof response.status === 'number') return response.status
  return response.ok ? 200 : 500
}
