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

