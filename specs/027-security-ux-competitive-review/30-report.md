# Report: 027-security-ux-competitive-review

## Evidence: final test status

command: npm test 2>&1 | grep -E 'Test Files|Tests '
exit: 0
at: 2026-12-21T17:38:52Z

 Test Files  137 passed (137)
      Tests  892 passed | 1 skipped (893)

## Gate results

- tests: PASS
- traceability: PASS (fixed round 1: AC IDs added to test titles; UX test renamed to .test.ts so the scanner sees it)
- complexity-and-principles: PASS (0 FAIL after Task 10 god-file split)
- audit-trail: PASS once this file and 25-verification.md exist

## Remediation record

Phase 1 round 1: traceability fixed. Principles gate not remediable within spec scope (baseline defect).

## Task 10 — Behavior-preserving god-file split (human-approved scope extension)

The complexity-and-principles gate (`check-code-principles.sh -BaseRef main`) failed on 5 pre-existing god files this spec touched. Split with no behavior change:

- `src/i18n/locales/es.ts`, `en.ts` -> 9-10 line composers over `locales/{es,en}/{landing,content,flow}.ts` (key order unchanged; `en` keeps the `Dictionary` type via `Pick`).
- `api/stripe-webhook.ts` (642 -> 92 lines) -> `api/_lib/webhook/{messages,state,signature,bookingData,emails,freeHour,calendarOps,bookingFlow}.ts`. `_resetEmailSent` still exported from the handler.
- `api/bookings/recorded-billing.ts` (381 -> 26 lines) -> `api/_lib/recordedBilling/{messages,auth,body,guards,session,responses}.ts`.
- `src/App.css` (976 lines) -> 8 sheets under `src/styles/` (each <200 lines), pulled in by `@import` from `App.css` in original order.
- Vercel routing: every new API module lives under `api/_lib/` (underscore-prefixed, not exposed as a route, same as existing helpers); `api/` top-level route files are unchanged.
- Tests: no assertions changed. Source-text tests (`AC-024-metadata-locale`, `landing-harness` `repoFile('src/App.css')`, `AC-027-ux-implementation`) now read the composed locale/stylesheet set. Existing AC-006/008/015/017/018/027 webhook and recorded-billing suites serve as the characterization coverage.

Evidence: `npm test` -> 137 files passed, 892 passed | 1 skipped; `tsc` (app + node) clean; `bash .standards/scripts/check-code-principles.sh -BaseRef main` -> 0 FAIL, 43 WARN; `vite build` succeeds.

## Re-verification 2026-12-24

npm test: 138 files, 900 passed | 1 skipped (exit 0). traceability exit 0. complexity-and-principles (-BaseRef main) exit 0, 0 FAIL/43 WARN. audit-trail exit 0. Remediation: none this run.

### Superseded mutation attempt (attempt history, human-authorised archive 2026-12-25)

command: /home/dbueno/projects/rexiAI-wt-027/.standards/scripts/run-mutation.sh --tier production --risk standard --evidence specs/027-security-ux-competitive-review/30-report.md
exit: 3
at: 2026-12-21T20:53:53Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: superseded-fail

### Superseded mutation attempt (attempt history, human-authorised archive 2026-12-25)

command: /home/dbueno/projects/rexiAI-wt-027/.standards/scripts/run-mutation.sh --tier production --risk high --evidence specs/027-security-ux-competitive-review/30-report.md
exit: 3
at: 2026-12-24T20:00:55Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: superseded-fail

## Task 10 (human-approved scope addition, CMO P0): privacy policy accuracy

- Policy ES and EN now disclose Vercel Web Analytics (cookieless, aggregated, processor Vercel Inc., purpose, legitimate interest); stale header comment fixed.
- Test: src/__tests__/AC-027-privacy-analytics-disclosure.test.ts.
- Recording opt-out vs consent mismatch: code is not opt-in, behaviour unchanged; recorded as open finding in docs/security-review.md.

## Remediation record (builder re-run 2026-12-24T20:05:10Z)
- Phase 1, attempt 1: complexity-and-principles (-BaseRef main) FAIL — src/content/privacy.ts grew 4 lines (god file). Fixed by moving analytics paragraphs to src/content/analyticsDisclosure.ts; gate now 0 FAIL.
- Stale .stryker-tmp sandbox broke AC-005-39; removed (gitignored artifact). 
- npm test: 139 files passed, 902 passed | 1 skipped.
- secrets gate exit 0; traceability exit 0.
- Mutation block above (exit 3, n/a score) is from scripts/run-mutation.sh and not edited.

### Superseded mutation attempt (attempt history, human-authorised archive 2026-12-25)

command: /home/dbueno/projects/rexiAI-wt-027/.standards/scripts/run-mutation.sh --tier production --risk high --evidence specs/027-security-ux-competitive-review/30-report.md
exit: 3
at: 2026-12-24T20:14:54Z
score_covered: 66.4
score_including_no_coverage: 56.4
threshold: 80
verdict: superseded-fail

## Builder re-verification 2026-12-25T10:03:20Z
- npm test: 142 files, 1036 passed | 1 skipped (exit 0).
- traceability exit 0; audit-trail exit 0; secrets exit 0.
- complexity-and-principles (-BaseRef main): exit 0, 0 FAIL, 44 WARN.
- Remediation: none (no code changes). Mutation: script-owned blocks above untouched; the user-reported targeted pass (94.4%) is not recorded here because only scripts/run-mutation.sh --evidence may write it.

## Mutation testing

command: /home/dbueno/projects/rexiAI-wt-027/.standards/scripts/run-mutation.sh --tier production --risk high --evidence specs/027-security-ux-competitive-review/30-report.md
exit: 0
at: 2026-12-25T10:05:22Z
score_covered: 94.4
score_including_no_coverage: 94.4
threshold: 80
verdict: PASS

## Mutation testing

command: /home/dbueno/projects/rexiAI-wt-027/.standards/scripts/run-mutation.sh --tier production --risk high --evidence specs/027-security-ux-competitive-review/30-report.md
exit: 0
at: 2026-12-25T10:10:52Z
score_covered: 94.4
score_including_no_coverage: 94.4
threshold: 80
verdict: PASS

## Remediation: Phase 2 round 3/3
- Failing check: ci / Unit Tests. Cause: `AC-027-competitive-docs.test.ts` asserted on unformatted markdown tables; Prettier-padded tables broke 3 tests (AC-027-12, AC-027-15..17, AC-027-22).
- Fix: test now normalizes table padding when reading docs (no gate config changed). `npm test`: 1036 passed, 1 skipped.
