import { spawnSync } from 'node:child_process'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { verifyPassword } from '../domain/adminAuth'

type Generated = { salt: string; hash: string }

function runHashScript(password: string): Generated {
  const result = spawnSync(
    process.execPath,
    [path.join(process.cwd(), 'scripts/hash-admin-password.mjs')],
    {
      input: password,
      encoding: 'utf8',
    }
  )
  expect(result.status).toBe(0)
  const salt = result.stdout.match(/^ADMIN_PASSWORD_SALT=([0-9a-f]+)$/m)?.[1] ?? ''
  const hash = result.stdout.match(/^ADMIN_PASSWORD_HASH=([0-9a-f]+)$/m)?.[1] ?? ''
  return { salt, hash }
}

const generated = runHashScript('correct-horse')

describe('AC-031 Task 1 — password hash verification', () => {
  it('AC-031-01: correct password verifies', async () => {
    const actual = await verifyPassword('correct-horse', generated.salt, generated.hash)
    expect(actual).toBe(true)
  })

  it('AC-031-02: wrong password rejected', async () => {
    const actual = await verifyPassword('wrong', generated.salt, generated.hash)
    expect(actual).toBe(false)
  })

  it('AC-031-03: empty candidate rejected without throwing', async () => {
    const actual = await verifyPassword('', generated.salt, generated.hash)
    expect(actual).toBe(false)
  })

  it('AC-031-04: malformed stored hash rejected without throwing', async () => {
    const badHash = 'deadbeef'
    const actual = await verifyPassword('correct-horse', generated.salt, badHash)
    expect(actual).toBe(false)
  })

  it('AC-031-05: different salt, different hash on repeated runs', () => {
    const second = runHashScript('correct-horse')
    expect(second.salt).not.toBe(generated.salt)
    expect(second.hash).not.toBe(generated.hash)
    expect(second.salt).toMatch(/^[0-9a-f]{32}$/)
    expect(second.hash).toMatch(/^[0-9a-f]{128}$/)
  })

  it('never throws for a non-hex stored hash or missing salt', async () => {
    expect(await verifyPassword('correct-horse', generated.salt, 'z'.repeat(128))).toBe(false)
    expect(await verifyPassword('correct-horse', '', generated.hash)).toBe(false)
  })

  it('hash script prints nothing but the two env lines', () => {
    const out = spawnSync(
      process.execPath,
      [path.join(process.cwd(), 'scripts/hash-admin-password.mjs')],
      {
        input: 'correct-horse',
        encoding: 'utf8',
      }
    ).stdout
    const lines = out.trim().split('\n')
    expect(lines).toHaveLength(2)
    expect(lines[0]).toMatch(/^ADMIN_PASSWORD_SALT=/)
    expect(lines[1]).toMatch(/^ADMIN_PASSWORD_HASH=/)
    expect(out).not.toContain('correct-horse')
  })
})
