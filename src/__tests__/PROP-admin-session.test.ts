// Property tests for the admin session token (spec 031 Task 2, production tier).
// Invariants implied by AC-031-06..AC-031-10.
import * as fc from 'fast-check'
import { describe, expect, it } from 'vitest'

import { createSession, SESSION_TTL_MS, verifySession } from '../domain/adminSession'

const usernameArb = fc.string({ minLength: 1, maxLength: 40 })
const secretArb = fc.string({ minLength: 8, maxLength: 80 })
const nowArb = fc.integer({ min: 0, max: 4_000_000_000_000 })

describe('PROP admin session token invariants', () => {
  it('round-trips for any username, secret, and time before expiry', () => {
    fc.assert(
      fc.property(
        usernameArb,
        secretArb,
        nowArb,
        fc.integer({ min: 0, max: SESSION_TTL_MS - 1 }),
        (username, secret, now, delta) => {
          const token = createSession(username, secret, now)
          expect(verifySession(token, secret, now + delta)).toEqual({ ok: true, username })
        }
      ),
      { numRuns: 60 }
    )
  })

  it('rejects at or after expiry', () => {
    fc.assert(
      fc.property(
        usernameArb,
        secretArb,
        nowArb,
        fc.integer({ min: 0, max: 1_000_000 }),
        (username, secret, now, delta) => {
          const token = createSession(username, secret, now)
          expect(verifySession(token, secret, now + SESSION_TTL_MS + delta)).toEqual({ ok: false })
        }
      ),
      { numRuns: 40 }
    )
  })

  it('rejects any single-character mutation of the token', () => {
    fc.assert(
      fc.property(
        usernameArb,
        secretArb,
        nowArb,
        fc.integer({ min: 0, max: 200 }),
        fc.constantFrom('A', 'B', '0', '9', '_', '-'),
        (username, secret, now, index, replacement) => {
          const token = createSession(username, secret, now)
          const at = index % token.length
          if (token[at] === replacement) return
          const mutated = token.slice(0, at) + replacement + token.slice(at + 1)
          expect(verifySession(mutated, secret, now)).toEqual({ ok: false })
        }
      ),
      { numRuns: 80 }
    )
  })

  it('rejects a secret that differs from the signing secret', () => {
    fc.assert(
      fc.property(
        secretArb,
        fc.string({ minLength: 8, maxLength: 80 }),
        nowArb,
        (secret, other, now) => {
          if (secret === other) return
          const token = createSession('admin', secret, now)
          expect(verifySession(token, other, now)).toEqual({ ok: false })
        }
      ),
      { numRuns: 40 }
    )
  })
})
