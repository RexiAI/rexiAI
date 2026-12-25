import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, it, expect } from 'vitest'
import { parse } from 'yaml'

const dir = join(process.cwd(), '.github/workflows')
const files = readdirSync(dir).filter((f) => f.endsWith('.yml'))
const load = (f: string) => parse(readFileSync(join(dir, f), 'utf8')) as any
const SHA = /@[0-9a-f]{40}(\s|$)/

function usesLines(f: string): string[] {
  return readFileSync(join(dir, f), 'utf8')
    .split('\n')
    .filter((l) => /^\s*-?\s*uses:/.test(l))
}

describe('AC-027 CI supply chain', () => {
  it('AC-027-09: every uses: reference is pinned to a 40-char SHA', () => {
    for (const f of files) {
      for (const l of usesLines(f)) expect(l, `${f}: ${l}`).toMatch(SHA)
    }
    const ci = readFileSync(join(dir, 'ci.yml'), 'utf8')
    const mut = readFileSync(join(dir, 'mutation.yml'), 'utf8')
    for (const a of ['actions/checkout', 'actions/setup-node']) {
      const pin = mut.match(new RegExp(`${a}@([0-9a-f]{40}) # (v[\\d.]+)`))!
      expect(pin).not.toBeNull()
      expect(ci).toContain(`${a}@${pin[1]} # ${pin[2]}`)
    }
    const rel = load('release.yml')
    expect(rel.jobs.release.uses).toMatch(
      /^RexiAI\/my-engineering-standards\/\.github\/workflows\/ci-release\.yml@[0-9a-f]{40}$/
    )
    expect(rel.permissions).toEqual({
      contents: 'write',
      issues: 'write',
      'pull-requests': 'write',
      'id-token': 'write',
    })
  })

  it('AC-027-10: no pwn-request triggers and no write-all permissions', () => {
    for (const f of files) {
      const w = load(f)
      const triggers = Object.keys(w.on ?? {})
      for (const t of ['pull_request_target', 'workflow_run', 'issue_comment'])
        expect(triggers, f).not.toContain(t)
      expect(readFileSync(join(dir, f), 'utf8')).not.toMatch(/permissions:\s*write-all/)
    }
  })

  it('AC-027-11: security workflow is wired', () => {
    const w = load('ci-security.yml')
    expect(w.on.push.branches).toContain('main')
    expect(w.on.pull_request.branches).toContain('main')
    expect(w.permissions['contents']).toBe('read')
    expect(w.permissions['actions']).toBe('read')
    expect(w.permissions['security-events']).toBe('write')
    const job = Object.values(w.jobs)[0] as any
    expect(job.uses).toMatch(
      /^RexiAI\/my-engineering-standards\/\.github\/workflows\/ci-security\.yml@[0-9a-f]{40}$/
    )
    expect(job.with['codeql-languages']).toBe('javascript-typescript')
  })

  it('AC-027-14: .firecrawl/ is gitignored', () => {
    expect(readFileSync('.gitignore', 'utf8')).toMatch(/^\.firecrawl\/$/m)
  })
})
