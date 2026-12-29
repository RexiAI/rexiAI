export const DEFAULT_WEBHOOK_TIMEOUT_MS = 4000

export interface PostWebhookOptions {
  readonly fetchImpl?: typeof fetch
  readonly timeoutMs?: number
  readonly idempotencyKey?: string
}

export interface ResolvedWebhookOptions {
  fetchImpl: typeof fetch
  timeoutMs: number
  idempotencyKey?: string
}

function createTimeoutSignal(timeoutMs: number): AbortSignal | undefined {
  return typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
    ? AbortSignal.timeout(timeoutMs)
    : undefined
}

function webhookHeaders(idempotencyKey?: string): Record<string, string> {
  return idempotencyKey
    ? { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey }
    : { 'Content-Type': 'application/json' }
}

export function buildWebhookRequestInit(
  payload: Record<string, unknown>,
  options: ResolvedWebhookOptions
): RequestInit {
  const signal = createTimeoutSignal(options.timeoutMs)
  return {
    method: 'POST',
    headers: webhookHeaders(options.idempotencyKey),
    body: JSON.stringify(payload),
    ...(signal ? { signal } : {}),
  }
}

export function normalizeTargetUrl(url: string | undefined): string {
  return typeof url === 'string' ? url.trim() : ''
}

export function resolveWebhookOptions(options?: PostWebhookOptions): ResolvedWebhookOptions {
  return {
    fetchImpl: options?.fetchImpl ?? globalThis.fetch.bind(globalThis),
    timeoutMs: options?.timeoutMs ?? DEFAULT_WEBHOOK_TIMEOUT_MS,
    idempotencyKey: options?.idempotencyKey,
  }
}

export function isSuccessResponse(response: Response): boolean {
  return response.ok || response.status === 202
}
