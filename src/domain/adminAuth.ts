import { timingSafeEqual } from 'node:crypto'

import { hashPassword, SCRYPT_KEY_LENGTH } from './adminScrypt.mjs'

/** 64-byte scrypt digest as lowercase hex. */
export const PASSWORD_HASH_PATTERN = /^[0-9a-f]{128}$/

function hasWellFormedInputs(candidate: string, salt: string, storedHash: string): boolean {
  return Boolean(candidate) && Boolean(salt) && PASSWORD_HASH_PATTERN.test(storedHash)
}

function digestsMatch(derived: Buffer, storedHash: string): boolean {
  const stored = Buffer.from(storedHash, 'hex')
  if (derived.length !== SCRYPT_KEY_LENGTH || stored.length !== derived.length) {
    return false
  }
  return timingSafeEqual(derived, stored)
}

/**
 * Verify a candidate password against the stored scrypt digest.
 *
 * Never throws: an empty candidate, missing salt, malformed stored hash, or
 * scrypt failure all resolve `false` (AC-031-03, AC-031-04). The digest is
 * compared with timingSafeEqual, never `===` (AC-031).
 */
export async function verifyPassword(
  candidate: string,
  salt: string,
  storedHash: string
): Promise<boolean> {
  if (!hasWellFormedInputs(candidate, salt, storedHash)) {
    return false
  }
  const derived = await hashPassword(candidate, salt).catch(() => null)
  if (derived === null) {
    return false
  }
  return digestsMatch(derived, storedHash)
}
