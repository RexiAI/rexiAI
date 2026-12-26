import { describe, expect, it } from 'vitest'

import { createSession, verifySession } from '../domain/adminSession'

const SECRET = 'test-session-secret'
const T = 1_800_000_000_000
const HOUR = 60 * 60 * 1000

describe('AC-031 Task 2 — signed session token', () => {
  it('AC-031-06: fresh token verifies one hour later', () => {
    const token = createSession('admin', SECRET, T)
    const actual = verifySession(token, SECRET, T + HOUR)
    expect(actual).toEqual({ ok: true, username: 'admin' })
  })

  it('AC-031-07: token expired at exactly eight hours', () => {
    const token = createSession('admin', SECRET, T)
    const actual = verifySession(token, SECRET, T + 8 * HOUR)
    expect(actual).toEqual({ ok: false })
  })

  it('AC-031-08: tampered payload rejected', () => {
    const token = createSession('admin', SECRET, T)
    const [segment, signature] = token.split('.') as [string, string]
    const payload = JSON.parse(Buffer.from(segment, 'base64url').toString('utf8'))
    const forged = Buffer.from(JSON.stringify({ ...payload, username: 'other' })).toString(
      'base64url'
    )
    const actual = verifySession(`${forged}.${signature}`, SECRET, T + HOUR)
    expect(actual).toEqual({ ok: false })
  })

  it('AC-031-09: wrong secret rejected', () => {
    const token = createSession('admin', SECRET, T)
    const actual = verifySession(token, 'another-secret', T + HOUR)
    expect(actual).toEqual({ ok: false })
  })

  it('AC-031-10: garbage input rejected without throwing', () => {
    expect(verifySession('not.a.token', SECRET, T)).toEqual({ ok: false })
    expect(verifySession('', SECRET, T)).toEqual({ ok: false })
    expect(verifySession('only-one-part', SECRET, T)).toEqual({ ok: false })
  })

  it('still verifies one millisecond before expiry', () => {
    const token = createSession('admin', SECRET, T)
    expect(verifySession(token, SECRET, T + 8 * HOUR - 1)).toEqual({ ok: true, username: 'admin' })
  })
})
