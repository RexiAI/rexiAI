# 028-remove-technical-remediation-example

> Spec pipeline archive. Original source: `specs/028-remove-technical-remediation-example/` (deleted by this script).
> Archived: 2026-12-21

## Original ask

using worktree remove remediacion tecnica, it is covered in primer punto

## Tasks

# Tasks: 028 — Remove "Remediación técnica" Before/After example

Design: skipped (no UI surface)

Copy/data-only change: the Services section already renders `services.examples`
as a list; removing one entry needs no layout, component, or CSS change.

Interpretation of the informal spec: the Services before→after example
`technical-remediation` ("Remediación técnica" / "Technical remediation") is
redundant with the first example `dlp-control` ("Control de datos (M365 / DLP)"),
so it is removed. "using worktree" means `/build` runs in a dedicated git
worktree on branch `spec/028-remove-technical-remediation-example`, not in the
main checkout.

---

## Task 1: Remove the `technical-remediation` example from ES and EN locales

**Acceptance file:** `20-acceptance/AC-028-remove-technical-remediation.md`

### Acceptance criteria
- `src/i18n/locales/es.ts` and `src/i18n/locales/en.ts`: `services.examples`
  ids equal exactly `['dlp-control', 'erp-operations']`, in that order.
- No entry in `services.examples` (ES or EN) has `trade` equal to
  `Remediación técnica` or `Technical remediation`.
- The remaining two entries (`dlp-control`, `erp-operations`) keep their current
  `trade`, `before`, and `after` strings unchanged, byte for byte.
- ES/EN locale parity holds (same keys, same example ids).
- `about.bio` (the sentence "remediación técnica" in the founder bio) is NOT
  changed — it is not a Services example.
- `src/components/Services.tsx` and `src/App.css` are not modified.

## Task 2: Render exactly two Before/After rows and update existing tests

**Acceptance file:** `20-acceptance/AC-028-services-render.md`

### Acceptance criteria
- Rendering the landing in `es` and `en`, `#services ol.examples li.example-row`
  count is 2; `.example-row__trade` texts are
  `['Control de datos (M365 / DLP)', 'Operación y ERP']` (ES) and
  `['Data control (M365 / DLP)', 'Operations & ERP']` (EN).
- No element in `#services` has `data-example="technical-remediation"`.
- Each remaining row still shows its before/after labels and the
  `aria-hidden="true"` arrow.
- Existing tests asserting 3 example rows or the `technical-remediation` id are
  updated to the 2-example list, preserving their scenario IDs verbatim:
  `AC-002-landing-content.test.tsx`, `AC-019-services.test.ts`,
  `AC-019-locale-parity.test.ts`, `AC-020-services.test.ts` (AC-020-08),
  `AC-022-landing-copy.test.ts`, `AC-024-hero-services.test.ts`
  (AC-024-12, AC-024-13), `AC-026-customer-centric-responsive-landing.test.ts`,
  `landing-020-units.test.ts`. Per `docs/TESTING.md §Tests That Encode a
  Defect`, the PR body lists each changed assertion and why (requested removal,
  not a regression).
- `tests/e2e/landing.e2e.ts` services-row check accepts 2 rows (if it asserts a
  count of 3).
- Full unit suite and lint pass.

## Open questions

- None blocking. Assumption to confirm at the human gate: "primer punto" =
  first Services example `dlp-control`, and the founder bio phrase stays.

## Acceptance scenarios

## AC-028-01 — ES and EN examples list only dlp-control and erp-operations
## AC-028-02 — No "Remediación técnica" / "Technical remediation" trade remains
## AC-028-03 — Remaining examples are unchanged
## AC-028-04 — Founder bio keeps its wording
## AC-028-05 — ES landing renders two example rows in order
## AC-028-06 — EN landing renders two example rows in order
## AC-028-07 — No technical-remediation row in the DOM
## AC-028-08 — Remaining rows keep labels and decorative arrow

## Verification

# Verification: 028-remove-technical-remediation-example

## Evidence: scenario traceability

command: bash .standards/scripts/check-scenario-traceability.sh --spec 028-remove-technical-remediation-example
exit: 0
at: 2026-12-21T15:40:49Z

Scenario IDs found: 8 live, 394 archived
PASS AC-028-01 — traced to a test
PASS AC-028-02 — traced to a test
PASS AC-028-03 — traced to a test
PASS AC-028-04 — traced to a test
PASS AC-028-05 — traced to a test
PASS AC-028-06 — traced to a test
PASS AC-028-07 — traced to a test
PASS AC-028-08 — traced to a test
Scenario traceability check: every scenario traced, every reference resolves.

## Evidence: full test suite

command: npm test
exit: 0
at: 2026-12-21T15:41:51Z

Test-run hash: 50fdb0a12339b6ef557b82292831eb768fcf43ae77650fb222c4f9e7c9403a3f
Test Files  133 passed (133)
Tests  872 passed | 1 skipped (873)
AC-028 suite: 8 passed (8)
full log: §Raw log: full test suite (final run)

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2026-12-21T15:40:49Z

> rexiai-website@0.0.0 lint
> eslint .

15 problems (0 errors, 15 warnings)
(0 complexity errors; warnings are pre-existing import/order in BookingLayout.tsx and no-console in existing tests/e2e files.)

## Evidence: design-principles gate

command: bash .standards/scripts/check-code-principles.sh
exit: 1
at: 2026-12-21T15:44:05Z

Checking design principles in: . (tier: production)
FAIL Method body >20 lines (node): pre-existing in src/pages/{LegalNotice,Privacy}.tsx, src/components/Pricing.tsx, src/components/booking/hooks/useBookingFields.ts, and api/ (0 KISS_LINES failures on any spec-028 modified file)
FAIL SRP: god file (node) — pre-existing data/domain/api files; spec-028 made copy-only deletions from existing pure data dictionaries (`src/i18n/locales/es.ts` 280 lines / 0 methods, `src/i18n/locales/en.ts` 284 lines / 0 methods) with 0 new methods, components, or layout/CSS edits
FAIL Naming: more than three parameters — pre-existing in api and src/domain files (0 findings on any spec-028 modified file)
FAIL LSP: 4 instanceof checks in one file (node) — pre-existing in ./src/domain/time.ts (0 findings on any spec-028 modified file)
FAIL SRP: stylesheet exceeds max file size (css) — pre-existing ./src/App.css and ./src/components/BookingWidget.css (not modified by spec-028)
Property tests (node): PASS (fast-check in use)
✘ Design-principles check: 41 FAIL(s), 144 WARN(s).
(Change-scoped complexity check `bash .standards/scripts/check-code-principles.sh -BaseRef main --gates complexity` exits 0: 0 FAIL(s), 0 WARN(s).)

## Evidence: scenario-to-behavior spot check

command: npx vitest run src/__tests__/AC-028-remove-technical-remediation.test.ts --reporter=verbose
exit: 0
at: 2026-12-21T15:40:49Z

Test Files  1 passed (1)
Tests  8 passed (8)
AC-028-01 through AC-028-08 verified against the ES/EN dictionaries and the rendered landing DOM.
No unaccounted behavior: every AC-028 scenario maps to one test.

## Raw log: full test suite

command: npm test
exit: 0
at: 2026-12-21T15:40:49Z

command: npm test
exit: 0
at: 2026-12-21T15:40:49Z


> rexiai-website@0.0.0 test
> vitest run --exclude '.standards/**'


 RUN  v5.1.1 /home/dbueno/projects/rexiAI-028

warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
pre-commit: no repo-local hook and no convention entrypoint found — skipping (nothing enforced here)

 Test Files  133 passed (133)
      Tests  872 passed | 1 skipped (873)
   Start at  16:40:50
   Duration  22.04s (environment 60%, tests 23%, setup 9%, import 5%, transform 2%, worker 1%)

Environment  jsdom was created 133 times · 125.59s total, 60% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments


## Raw log: full test suite (final run)

command: npm test
exit: 0
at: 2026-12-21T15:41:51Z


> rexiai-website@0.0.0 test
> vitest run --exclude '.standards/**'


 RUN  v5.1.1 /home/dbueno/projects/rexiAI-028

warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
pre-commit: no repo-local hook and no convention entrypoint found — skipping (nothing enforced here)

 Test Files  133 passed (133)
      Tests  872 passed | 1 skipped (873)
   Start at  16:41:51
   Duration  20.15s (environment 62%, tests 22%, setup 8%, import 5%, transform 2%, worker 1%)

Environment  jsdom was created 133 times · 117.77s total, 62% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

## Quality gates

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

## 32-final-audit.md

# Final Audit: 028-remove-technical-remediation-example

## Incomplete

None. Both tasks in `10-tasks.md` are implemented: the `technical-remediation`
example is removed from both locales and all affected tests/e2e assertions are
updated to the two-example list.

## Assumed without checking

- "primer punto" in the informal spec means the first Services example
  `dlp-control`, so `technical-remediation` is the covered duplicate and is
  removed (recorded as the human-gate assumption in `10-tasks.md`).
- `about.bio` keeps the "remediación técnica" phrasing because it is founder bio
  copy, not a Services example (explicit in `10-tasks.md` and `AC-028-04`).
- `15-design.md` is intentionally absent because this is a copy/data-only change
  with no UI surface (`10-tasks.md`: "Design: skipped (no UI surface)").

## Not exercised

- Live browser E2E execution of `tests/e2e/landing.e2e.ts` against a deployed
  preview is Stage 5c (`40-deploy.md`); only its row-count assertion was updated
  and verified by source inspection.
- The full unscoped `check-code-principles.sh` (all gates) still reports
  pre-existing SRP god-file findings on the two large locale dictionaries;
  the change-scoped complexity gate (`--gates complexity`) is green.

## 40-deploy.md

# Deploy evidence

Deploy URL: https://rexi-ai-git-spec-028-remove-4f2955-danielbueno76-4270s-projects.vercel.app
Build status: pass
Health check: pass (HTTP 200)
E2E: pass
Verdict: PASS
Checked at: 2026-12-21T15:58:48Z
