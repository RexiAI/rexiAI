import { createHmac } from 'node:crypto'

import { safeEqualStrings } from './safeEqual.js'

export const SESSION_TTL_MS = 8 * 60 * 60 * 1000

export type SessionVerification = { ok: true; username: string } | { ok: false }

interface SessionPayload {
  username: string
  exp: number
}

function sign(payloadSegment: string, secret: string): string {
  return createHmac('sha256', secret).update(payloadSegment).digest('base64url')
}

function signaturesMatch(provided: string, expected: string): boolean {
  return safeEqualStrings(provided, expected)
}

function decodePayload(segment: string): SessionPayload | null {
  try {
    const parsed: unknown = JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'))
    if (typeof parsed !== 'object' || parsed === null) {
      return null
    }
    const { username, exp } = parsed as Partial<SessionPayload>
    if (typeof username !== 'string' || typeof exp !== 'number') {
      return null
    }
    return { username, exp }
  } catch {
    return null
  }
}

/**
 * Signed session token: `base64url(payload).base64url(hmac-sha256)`.
 * `now` is epoch milliseconds; the token expires 8 h later (AC-031-07 tests
 * the exact boundary `now >= exp`).
 */
export function createSession(username: string, secret: string, now: number): string {
  const payload: SessionPayload = { username, exp: now + SESSION_TTL_MS }
  const segment = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  return `${segment}.${sign(segment, secret)}`
}

/** Never throws: malformed, tampered, or expired tokens all yield `{ok:false}`. */
export function verifySession(token: string, secret: string, now: number): SessionVerification {
  if (typeof token !== 'string') {
    return { ok: false }
  }
  const parts = token.split('.')
  if (parts.length !== 2) {
    return { ok: false }
  }
  const [segment, providedSignature] = parts as [string, string]
  if (!signaturesMatch(providedSignature, sign(segment, secret))) {
    return { ok: false }
  }
  const payload = decodePayload(segment)
  if (payload === null || now >= payload.exp) {
    return { ok: false }
  }
  return { ok: true, username: payload.username }
}
