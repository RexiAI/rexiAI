import { existsSync, readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

const read = (p: string) => readFileSync(p, 'utf8')
// Prettier pads markdown tables; collapse padding so assertions are format-independent.
const unpad = (md: string) =>
  md
    .split('\n')
    .map((l) => (l.startsWith('|') ? l.replace(/-{3,}/g, '---').replace(/ {2,}/g, ' ') : l))
    .join('\n')
const readDoc = (p: string) => unpad(read(p))
const sec = read('docs/security-review.md')
const d1 = readDoc('docs/competitive-ux/01-positioning-and-competitor-set.md')
const d2 = readDoc('docs/competitive-ux/02-benchmark-profiles.md')
const d3 = readDoc('docs/competitive-ux/03-competitive-report.md')
const d4 = readDoc('docs/competitive-ux/04-ux-implementation.md')

const CONTROLS = [
  'Authentication',
  'Authorization',
  'Data Encryption',
  'Secrets Management',
  'Input Validation',
  'SSRF',
  'CSRF',
  'CORS',
  'Password Hashing',
  'JWT Validation Checklist',
  'Upstream Error Responses Must Not Reach the Client',
  'Escape User Data in Outbound HTML',
  'Internal and Machine-Facing Endpoints Fail Closed',
  'Vulnerability Scanning',
  'Dependency Management',
  'CI/CD Supply Chain',
]
const names = (md: string) => [...md.matchAll(/^### (.+)$/gm)].map((m) => m[1])
const cards = () => d2.split('## Profile Cards')[1].split('## Tension Plot Summary')[0]

describe('AC-027 security review document', () => {
  it('AC-027-01 has required structure, verdicts and no credential values', () => {
    expect(sec).toContain('# Security Review: RexiAI')
    expect(sec).toMatch(/Review date: \d{4}-\d{2}-\d{2}/)
    for (const s of [
      '## Scope',
      '## Live Surface Probe',
      '## Control Assessment',
      '## Findings',
      '## Remediation Map',
      '## Accepted Risks',
    ])
      expect(sec).toContain(s)
    const ctl = sec.split('## Control Assessment')[1].split('## Findings')[0]
    for (const c of CONTROLS) {
      const block = ctl.split(`### ${c}\n`)[1]?.split('\n### ')[0] ?? ''
      expect(block, c).toMatch(/- Verdict: (PASS|FAIL|N\/A)/)
      expect(block, c).toContain('- Rationale:')
      expect(block, c).toContain('- Evidence:')
    }
    expect(sec).not.toMatch(/sk_live_|whsec_|ghp_|Bearer [A-Za-z0-9]/)
  })

  it('AC-027-02 AC-027-27 every finding is mapped and none is left pending', () => {
    const rows = [...sec.matchAll(/^\| (SEC-027-\d+) \|/gm)].map((m) => m[1])
    expect(rows.length).toBeGreaterThanOrEqual(6)
    const map = sec.split('## Remediation Map')[1].split('## Accepted Risks')[0]
    for (const id of rows) expect(map).toContain(`| ${id} |`)
    expect(map).not.toMatch(/pending|TBD/i)
    expect(sec).toContain('Fixed (Task 2)')
    expect(sec).toContain('Fixed (Task 3)')
    expect(sec).toContain('Fixed (Task 4)')
  })
})

describe('AC-027 competitive documents', () => {
  const scoped = d1.split('## Scoped Competitor Set')[1].split('## Sources and Method')[0]
  const tierNames = (tier: string) =>
    [
      ...(scoped.split(`### ${tier}`)[1]?.split('\n### ')[0] ?? '').matchAll(/^- \*\*(.+?)\*\*/gm),
    ].map((m) => m[1])
  const scopedNames = ['Direct', 'Adjacent', 'Aspirational'].flatMap(tierNames)

  it('AC-027-12 AC-027-13 AC-027-14 doc 01: sections, labels and set size', () => {
    for (const l of [
      'Identity / aesthetic register:',
      'Offer:',
      'Target clients:',
      'Differentiator:',
      'Scoping consequence:',
      'Strategic tension:',
      'Brand balance:',
    ])
      expect(d1).toContain(l)
    expect(d1).toContain(
      '60% technical credibility, 25% commercial clarity, 15% visual/editorial craft'
    )
    expect(scopedNames.length).toBeGreaterThanOrEqual(8)
    expect(scopedNames.length).toBeLessThanOrEqual(12)
    expect(new Set(scopedNames).size).toBe(scopedNames.length)
    expect(d1).toMatch(/Research tool: Firecrawl/)
    expect(d1).toMatch(/Research date: \d{4}-\d{2}-\d{2}/)
    expect(read('.gitignore')).toContain('.firecrawl/')
    const matrix = d1.split('## Candidate Scoring Matrix')[1].split('## Scoped')[0]
    const rows = matrix
      .split('\n')
      .filter((l) => l.startsWith('| ') && !l.startsWith('| Candidate') && !l.startsWith('| ---'))
    expect(rows.length).toBeGreaterThanOrEqual(10)
    expect(rows.length).toBeLessThanOrEqual(18)
    for (const r of rows) expect(r).toContain('http')
    for (const n of scopedNames) expect(matrix).toContain(`| ${n} |`)
  })

  it('AC-027-13 doc 01: each scoped competitor has two distinct sources', () => {
    for (const block of scoped.split(/^- \*\*/m).slice(1)) {
      const urls = new Set(block.match(/https?:\/\/[^\s,;)]+/g))
      expect(urls.size).toBeGreaterThanOrEqual(2)
    }
  })

  it('AC-027-15 AC-027-16 AC-027-17 doc 02: one card per scoped competitor with full score tables', () => {
    const cardNames = names(cards())
    expect(cardNames).toEqual(scopedNames.length ? expect.arrayContaining(scopedNames) : [])
    expect(cardNames.length).toBe(scopedNames.length)
    for (const block of cards().split(/^### /m).slice(1)) {
      expect(block).toContain('| Dimension | Score (1-5) | Justification | Source |')
      for (const l of [
        'Profile / Tier',
        'One-liner',
        'Model / size / geography',
        'Notable clients / evidence',
        'Tension Plot',
        'Technical credibility:',
        'Commercial clarity:',
        'Quadrant:',
        'Read for RexiAI',
        'Strength to learn from',
        'Weakness to exploit / white-space it exposes',
        'Threat to RexiAI',
      ])
        expect(block).toContain(l)
      const scores = [...block.matchAll(/^\| [^|]+ \| (\d) \|/gm)].map((m) => Number(m[1]))
      expect(scores).toHaveLength(10)
      for (const s of scores) expect(s >= 1 && s <= 5).toBe(true)
      expect(new Set(block.match(/https?:\/\/[^\s,;|)]+/g)).size).toBeGreaterThanOrEqual(2)
    }
    expect(d2).toContain('benchmark-methodology')
    expect(d2).not.toMatch(/\| (Total|Composite|Average)/i)
  })

  // eslint-disable-next-line complexity -- doc-structure assertions are linear
  it('AC-027-18 AC-027-19 AC-027-20 AC-027-21 doc 03: sections, tiers and recommendations', () => {
    for (const s of [
      '## 1. Executive Summary',
      '## 2. Market Landscape & Category Framing',
      '## 3. Competitor Tiers',
      '## 4. Benchmarking Matrix',
      '## 5. Deep Dives',
      '## 6. White-Space & Threats',
      '## 7. Strategic Recommendations',
      '## 8. Sources & Methodology Appendix',
      '## 9. Current-Site UX Analysis',
      '## Trigger Questions for Team Alignment',
    ])
      expect(d3).toContain(s)
    const tiers = d3.split('## 3. Competitor Tiers')[1].split('## 4.')[0]
    for (const n of scopedNames) expect(tiers.split(`- ${n}\n`).length - 1).toBe(1)
    const recs = d3.split('## 7. Strategic Recommendations')[1].split('## 8.')[0]
    expect((recs.match(/^### R\d/gm) ?? []).length).toBeGreaterThanOrEqual(3)
    expect((recs.match(/Balance impact:/g) ?? []).length).toBe(
      (recs.match(/^### R\d/gm) ?? []).length
    )
    const ux = d3.split('## 9. Current-Site UX Analysis')[1].split('## Trigger')[0]
    expect((ux.match(/Evidence:/g) ?? []).length).toBeGreaterThanOrEqual(5)
    expect((ux.match(/Recommendation:/g) ?? []).length).toBeGreaterThanOrEqual(5)
    expect((d3.split('## Trigger Questions')[1].match(/^\d\. /gm) ?? []).length).toBe(5)
  })

  it('AC-027-22 doc 04 traces every recommendation and finding, and P1 is implemented', () => {
    const recIds = [...d3.matchAll(/^### (R\d)\./gm)].map((m) => m[1])
    const findIds = [...d3.matchAll(/^### (F\d)\./gm)].map((m) => m[1])
    for (const id of [...recIds, ...findIds]) expect(d4).toMatch(new RegExp(`\\| ${id} \\|`))
    for (const row of d4.split('\n').filter((l) => /^\| (R|F)\d /.test(l)))
      expect(row).toMatch(/Implemented|Deferred — .{10,}/)
    const p1 = d3.matchAll(/^### (R\d)\.[\s\S]*?Priority: P1/gm)
    for (const m of p1) expect(d4).toMatch(new RegExp(`\\| ${m[1]} \\|[^\\n]*Implemented`))
    expect(d3).toContain('04-ux-implementation.md')
    expect(d4).toContain('03-competitive-report.md')
    expect(existsSync('docs/competitive-ux/04-ux-implementation.md')).toBe(true)
  })
})
