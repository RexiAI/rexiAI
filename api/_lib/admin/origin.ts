import type { ApiRequest } from '../httpTypes.js'

function header(req: ApiRequest, name: string): string | null {
  const raw = req.headers?.[name]
  const value = Array.isArray(raw) ? raw[0] : raw
  if (typeof value !== 'string') {
    return null
  }
  const trimmed = value.trim()
  return trimmed ? trimmed : null
}

function isLocalHost(host: string): boolean {
  return host.startsWith('localhost') || host.startsWith('127.0.0.1')
}

function allowedOrigins(host: string, proto: string | null): string[] {
  if (proto === 'http' || isLocalHost(host)) {
    return [`http://${host}`, `https://${host}`]
  }
  return [`https://${host}`]
}

/**
 * CSRF guard (docs/SECURITY.md §CSRF): the request's `Origin` must be the exact
 * origin of this host. A missing Origin, or an allowlist mismatch, is refused.
 */
export function isSameOrigin(req: ApiRequest): boolean {
  const origin = header(req, 'origin')
  const host = header(req, 'host')
  if (!origin || !host) {
    return false
  }
  return allowedOrigins(host, header(req, 'x-forwarded-proto')).includes(origin)
}
