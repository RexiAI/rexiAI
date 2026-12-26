// Shared scrypt parameters for the admin password hash. Imported by both the
// domain verifier (src/domain/adminAuth.ts) and the CLI generator
// (scripts/hash-admin-password.mjs), so the salt/hash format has one owner.
import { scrypt as scryptCallback, scryptSync } from 'node:crypto'

export const SCRYPT_KEY_LENGTH = 64
// Memory-hard: 32 MiB per hash (N=2^15, r=8, p=1). maxmem must exceed the
// 32 MiB working set or Node rejects the call with ERR_CRYPTO_INVALID_SCRYPT_PARAMS.
export const SCRYPT_PARAMS = { N: 2 ** 15, r: 8, p: 1, maxmem: 128 * 1024 * 1024 }

export function hashPasswordSync(password, salt) {
  return scryptSync(password, salt, SCRYPT_KEY_LENGTH, SCRYPT_PARAMS)
}

export function hashPassword(password, salt) {
  return new Promise((resolve, reject) => {
    scryptCallback(password, salt, SCRYPT_KEY_LENGTH, SCRYPT_PARAMS, (error, derived) => {
      if (error) reject(error)
      else resolve(derived)
    })
  })
}
