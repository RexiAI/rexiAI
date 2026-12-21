# Build Report: 028-remove-technical-remediation-example

## Summary

Implemented both tasks of `specs/028-remove-technical-remediation-example/10-tasks.md`:

- **Task 1 (Remove `technical-remediation` from ES and EN locales):** removed the
  redundant `technical-remediation` entry from `services.examples` in
  `src/i18n/locales/es.ts` and `src/i18n/locales/en.ts`; `dlp-control` and
  `erp-operations` remain byte-for-byte unchanged, and `about.bio` still carries
  its founder-bio wording.
- **Task 2 (Render two rows and update existing tests):** added
  `src/__tests__/AC-028-remove-technical-remediation.test.ts` covering
  `AC-028-01` through `AC-028-08`; updated every existing unit/e2e assertion
  that pinned three example rows or the `technical-remediation` id, preserving
  scenario IDs verbatim; updated the AC-022 row indexes and the E2E row count.
- No changes to `src/components/Services.tsx` or `src/App.css`.

## Changed Assertions (docs/TESTING.md §Tests That Encode a Defect)

Every assertion below changed because the requested removal makes the old
three-example/technical-remediation value obsolete — not because of a regression.

- `src/__tests__/AC-002-landing-content.test.tsx` (`AC-002-02`): example row
  count `3` → `2`; id list removed `technical-remediation`; test title updated
  to "two examples".
- `src/__tests__/AC-019-services.test.ts` (`AC-019-09`, `AC-019-10`): example
  row counts `3` → `2`; titles updated "three Before/After cases"/"all three
  examples" → two.
- `src/__tests__/AC-019-locale-parity.test.ts` (`AC-019-21`): ES/EN example id
  list removed `technical-remediation`.
- `src/__tests__/AC-020-services.test.ts` (`AC-020-08`): example pairs count
  `3` → `2`; `rowTrades` removed `'remediacion tecnica'`; title updated.
- `src/__tests__/AC-022-landing-copy.test.ts`:
  - `AC-022-01-01`: `.example-row__cell` count `6` → `4`.
  - `AC-022-01-04`: `.example-row__arrow` count `3` → `2`.
  - `AC-022-05-01`, `AC-022-05-02`, `AC-022-05-03`: rows length `3` → `2`,
    ERP row index `[2]` → `[1]`, and dictionary index `[2]` → `[1]`.
  - `AC-022-05-04`: example id list removed `technical-remediation`.
- `src/__tests__/AC-024-hero-services.test.ts` (`AC-024-12`, `AC-024-13`):
  expected id list removed `technical-remediation`; row count `3` → `2`;
  rendered headings removed `'Remediación técnica'`; title updated to 2 cases.
- `src/__tests__/AC-026-customer-centric-responsive-landing.test.ts`
  (`AC-026-04`): example id list removed `technical-remediation`.
- `src/__tests__/landing-020-units.test.ts`: `.example-row` count `3` → `2`.
- `src/__tests__/landing-units.test.ts`: heading-hierarchy h3 count `11` → `10`
  (one fewer example row heading), with the explanatory comment updated.
- `tests/e2e/landing.e2e.ts` (`AC-022-01`): expected row count `3` → `2` and
  assertion message updated from three to two rows.

## Complexity Summary

- ESLint `complexity` gate (`<= 6` per function): PASS (`npm run lint`, exit 0,
  0 errors / 15 pre-existing warnings, 0 complexity errors).
- Change-scoped design-principles complexity gate:
  `.standards/scripts/check-code-principles.sh -BaseRef main --gates complexity`
  exits 0 (0 FAIL, 0 WARN).
- Full unscoped `check-code-principles.sh` exits 1 with 41 pre-existing
  FAILs / 144 WARNs across the repo (0 findings introduced on any spec-028
  modified file; the two locale files are existing pure-data dictionaries with
  0 methods, and no new method-level complexity was introduced).

## Gate Results

| Gate | Script / Command | Exit | At (UTC) | Status |
|---|---|---|---|---|
| `traceability` | `bash .standards/scripts/check-scenario-traceability.sh --spec 028-remove-technical-remediation-example` | `0` | `2026-12-21T15:40:49Z` | PASS (8 live, 394 archived) |
| `tests` | `npm test` | `0` | `2026-12-21T15:40:49Z` | PASS (133 files, 872 passed, 1 skipped) |
| `complexity` | `npm run lint` | `0` | `2026-12-21T15:40:49Z` | PASS (0 errors, 15 pre-existing warnings) |
| `format` | `npm run format:check` | `0` | `2026-12-21T15:40:49Z` | PASS |
| `build` | `npm run build` | `0` | `2026-12-21T15:40:49Z` | PASS (`tsc -b && vite build`) |
| `secrets` | `bash .standards/scripts/check-no-hardcoded-secrets.sh` | `0` | `2026-12-21T15:40:49Z` | PASS |
| `complexity-and-principles` | `bash .standards/scripts/check-code-principles.sh` | `1` | `2026-12-21T15:44:05Z` | 0 new code findings on modified files (41 FAIL / 144 WARN pre-existing repo-wide debt, including existing pure-data locale dictionaries) |
| `complexity-scoped` | `bash .standards/scripts/check-code-principles.sh -BaseRef main --gates complexity` | `0` | `2026-12-21T15:43:47Z` | PASS (change-scoped; 0 FAIL, 0 WARN) |
| `audit-trail` | `bash .standards/scripts/check-audit-trail.sh 028-remove-technical-remediation-example` | `0` | `2026-12-21T15:41:39Z` | PASS |
| `goal-contract` | `bash .standards/scripts/check-goal-contract.sh 028-remove-technical-remediation-example` | `0` | `2026-12-21T15:41:39Z` | PASS (no 12-goal.md) |

## Final Test Status

```
command: npm test
exit: 0
at: 2026-12-21T15:41:51Z
Test-run hash: 50fdb0a12339b6ef557b82292831eb768fcf43ae77650fb222c4f9e7c9403a3f
summary: 133 passed, 872 passed | 1 skipped (873) including all 8 AC-028 scenarios
```

## Final Audit Resolution (`32-final-audit.md`)

- **Incomplete:** none; both tasks implemented and verified.
- **Assumed without checking:** "primer punto" = first Services example
  `dlp-control` (the assumption recorded at the human gate in `10-tasks.md`);
  `about.bio` wording intentionally preserved per `AC-028-04`; no `15-design.md`
  because the change has no UI surface.
- **Not exercised:** live browser E2E execution of `tests/e2e/landing.e2e.ts`
  against a deployed preview belongs to Stage 5c (`40-deploy.md`); only the
  source assertion was updated. Full unscoped design-principles debt (41 FAIL /
  144 WARN, including the existing locale data dictionaries) is pre-existing
  repo-wide; no new findings were introduced on the modified files.

## Remediation Record

- Phase 1 (pre-PR local gates): one test-only fix during implementation —
  `AC-028-03` equality fixtures needed the `id` field to match the dictionary
  entry shape, and `landing-units.test.ts` expected the old h3 count; both fixed
  before the gate runs above.
- Phase 2 (CI): none run locally.
- Phase 3 (deploy verification): not run locally; owned by Stage 5c.

Autopilot: false

## Mutation testing

command: .standards/scripts/run-mutation.sh --tier mvp --risk standard --evidence specs/028-remove-technical-remediation-example/30-report.md
exit: 0
at: 2026-12-21T15:41:42Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: SKIP
reason: skipped (tier: mvp)
