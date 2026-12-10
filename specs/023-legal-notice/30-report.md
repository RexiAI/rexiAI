# 30 — Report: 023-legal-notice (stage 5a, Mutation Runner)

## Verdict: GREEN — scoped mutation score 80.37% ≥ 80% threshold (re-run after phase-1 remediation round 1)

| Row | Value |
|---|---|
| Verifier verdict (carried forward) | PASS (`25-verification.md`, attempt 2, phase 1; attempt 1 also PASS) |
| Conformance tier | production (mutation gate applies) |
| Mutation score | **scoped** (6 files) 80.37% incl. no-coverage (83.50% covered); killed 86, survived 17, no-coverage 4; threshold 80% — MET |
| Complexity summary (carried) | eslint complexity ≤6 clean, `tsc -b` 0, check-code-principles 0 FAIL |
| Equivalent mutants | see below |
| Remediation record | Phase 1, attempt 2, round 1: prior mutation BLOCK (71.03% scoped) resolved by remediation round 1 (new tests `AC-023-render-structure.test.ts` etc.) and Verifier attempt 2 PASS; mutation re-run met threshold in one scope pass (no survivor pass needed). Phase 2: none. |

## Evidence: mutation scope pass

command: npm run mutation -- --only src/App.tsx,src/components/Footer.tsx,src/pages/Privacy.tsx,src/pages/routing.ts,src/pages/LegalNotice.tsx,src/components/LegalPageNav.tsx
exit: 0
at: 2026-12-10T10:31:19Z

Note: `run-mutation.sh --base` fails (`--since` unsupported by Stryker 10.1.1; tooling defect), so scope set via `--only` on the six changed mutable files. Score is scoped, not whole-tree.
Per-file: App 100, LegalPageNav 100, Privacy 83.33, LegalNotice 80.00, routing 79.41, Footer 66.67.

### Remaining survivors (named)
- `src/pages/routing.ts` (10 survived + 4 no-cov): `typeof window === 'undefined'` guards in the four predicates — **equivalent under jsdom** (window always defined, branch unreachable); `window.location?.pathname` optional chaining (location always an object); trailing-slash regex variant behaviour-equal for single slash.
- `src/pages/Privacy.tsx` (4): pre-existing SectionView rendering, not spec scope.
- `src/pages/LegalNotice.tsx` (2): React `key` callbacks/strings, not observable.
- `src/components/Footer.tsx` (1): className string literal.

Equivalent (un-killable) mutants: the four `typeof window === 'undefined'` guards in routing.ts (and the associated `window.location?.` optional chaining). Others are killable but left; threshold met.

## Evidence: final test status

command: npm test
exit: 0
at: 2026-12-10T10:31:40Z

807 passed | 1 skipped (808).

## Warnings carried
- Pre-existing env-gated LIVE skip: `describe.skipIf(!LIVE)` in `src/__tests__/AC-006-bot-adapter.test.ts:705`; untouched by 023.
- check-code-principles WARNs (non-blocking): LegalNotice 44 lines, Privacy SectionView 43 / Privacy 29 lines (>20), 2× duplicated 4-line blocks, naming boolean flag param `hasNif` (legalEntity.ts:47).
- Tooling: `run-mutation.sh` `--since` unsupported by Stryker 10.1.1 — fix the script.

Nothing committed or pushed.
PR: https://github.com/RexiAI/rexiAI/pull/132 (commits: 7 incl. this record commit)
