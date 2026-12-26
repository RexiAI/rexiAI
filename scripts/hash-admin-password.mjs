#!/usr/bin/env node
// Generate ADMIN_PASSWORD_SALT / ADMIN_PASSWORD_HASH for the admin panel.
//
// Usage:
//   printf '%s' 'your-password' | node scripts/hash-admin-password.mjs
//
// Reads the password from stdin (never argv — argv is visible in ps), prints
// only the two env lines, and never echoes the password or the hash inputs.
import { randomBytes } from 'node:crypto'
import { text } from 'node:stream/consumers'

import { hashPasswordSync } from '../src/domain/adminScrypt.mjs'

const SALT_BYTES = 16

async function main() {
  const password = (await text(process.stdin)).replace(/\r?\n$/, '')
  if (!password) {
    console.error('hash-admin-password: provide the password on stdin')
    process.exitCode = 1
    return
  }
  const salt = randomBytes(SALT_BYTES).toString('hex')
  const hash = hashPasswordSync(password, salt).toString('hex')
  console.log(`ADMIN_PASSWORD_SALT=${salt}`)
  console.log(`ADMIN_PASSWORD_HASH=${hash}`)
}

main()
