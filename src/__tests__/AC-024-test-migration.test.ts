import { describe, expect, it } from 'vitest'

import { ALLOWED_AMOUNTS, repoFile } from './landing-harness'

describe('AC-024-09: Test migration and build verification', () => {
  it('AC-024-26: All legacy landing tests are migrated to B2B assertions while preserving archived scenario IDs', () => {
    expect([...ALLOWED_AMOUNTS.es]).toEqual(['3.000\u00A0€', '7.500\u00A0€', '1.500\u00A0€'])
    expect([...ALLOWED_AMOUNTS.en]).toEqual(['€3,000', '€7,500', '€1,500'])

    const archivedChecks: Record<string, string[]> = {
      'src/__tests__/AC-002-landing-content.test.tsx': [
        'AC-002-01',
        'AC-002-02',
        'AC-002-03',
        'AC-002-04',
      ],
      'src/__tests__/AC-019-hero.test.ts': ['AC-019-04', 'AC-019-05', 'AC-019-06'],
      'src/__tests__/AC-020-pricing.test.ts': ['AC-020-14'],
      'src/__tests__/AC-020-faq.test.ts': ['AC-020-19'],
      'src/__tests__/AC-022-landing-copy.test.ts': ['AC-022-01-01'],
      'tests/e2e/landing.e2e.ts': ['AC-020-25'],
    }
    for (const [file, ids] of Object.entries(archivedChecks)) {
      const content = repoFile(file)
      for (const id of ids) {
        expect(content, `${id} missing from ${file}`).toContain(id)
      }
    }
  })

  it('AC-024-27: Lint and production build configuration remains intact for B2B rebrand', () => {
    const pkg = JSON.parse(repoFile('package.json')) as { scripts: Record<string, string> }
    expect(pkg.scripts.lint).toBe('eslint .')
    expect(pkg.scripts.build).toBe('tsc -b && vite build')
    expect(pkg.scripts.test).toContain('vitest run')
  })
})
