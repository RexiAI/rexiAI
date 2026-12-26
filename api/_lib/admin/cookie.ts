import type { ApiRequest } from '../httpTypes.js'

export const SESSION_COOKIE_NAME = 'admin_session'
const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60

function cookieAttributes(maxAge: number): string {
  return `HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${maxAge}`
}

/** `Set-Cookie` value for a fresh dashboard session (AC-031-11). */
export function sessionCookie(token: string): string {
  return `${SESSION_COOKIE_NAME}=${token}; ${cookieAttributes(SESSION_MAX_AGE_SECONDS)}`
}

/** `Set-Cookie` value that clears the session (AC-031-17). */
export function clearedSessionCookie(): string {
  return `${SESSION_COOKIE_NAME}=; ${cookieAttributes(0)}`
}

/** Raw `Cookie` header parsing; returns null when the cookie is absent. */
export function readCookie(req: ApiRequest, name: string): string | null {
  const raw = req.headers?.['cookie']
  const header = Array.isArray(raw) ? raw[0] : raw
  if (typeof header !== 'string') {
    return null
  }
  for (const part of header.split(';')) {
    const [key, ...rest] = part.trim().split('=')
    if (key === name) {
      return rest.join('=')
    }
  }
  return null
}
