# Verification — 032-quiz-cookie-redesign

## Evidence: scenario traceability

command: bash .standards/scripts/check-scenario-traceability.sh --spec 032-quiz-cookie-redesign
exit: 1
at: 2026-12-27T14:37:24Z

Scenario IDs found: 28 live, 519 archived

PASS AC-032-01 — traced to a test
PASS AC-032-02 — traced to a test
PASS AC-032-03 — traced to a test
PASS AC-032-04 — traced to a test
PASS AC-032-05 — traced to a test
PASS AC-032-06 — traced to a test
PASS AC-032-07 — traced to a test
PASS AC-032-08 — traced to a test
PASS AC-032-09 — traced to a test
PASS AC-032-10 — traced to a test
PASS AC-032-11 — traced to a test
PASS AC-032-12 — traced to a test
PASS AC-032-13 — traced to a test
PASS AC-032-14 — traced to a test
PASS AC-032-15 — traced to a test
PASS AC-032-16 — traced to a test
PASS AC-032-17 — traced to a test
PASS AC-032-18 — traced to a test
PASS AC-032-19 — traced to a test
PASS AC-032-20 — traced to a test
PASS AC-032-21 — traced to a test
PASS AC-032-22 — traced to a test
PASS AC-032-23 — traced to a test
PASS AC-032-24 — traced to a test
PASS AC-032-25 — traced to a test
PASS AC-032-26 — traced to a test
PASS AC-032-27 — traced to a test
PASS AC-032-28 — traced to a test

FAIL AC-030-26 — referenced in a test but no matching scenario heading exists in  docs/changes/030-*.md for archived spec 030. Stale ID after a rename, or a typo.

✘ Scenario traceability check: 1 violation(s).

Note: All 28 live scenarios for spec `032-quiz-cookie-redesign` (`AC-032-01`..`AC-032-28`) passed traceability. The single violation (`AC-030-26`) is pre-existing in `src/__tests__/AC-030-05-routing-ctas.test.ts:98` against archived `docs/changes/030-*.md` and out of scope for spec 032.

## Evidence: full test suite

command: npm test
exit: 0
at: 2026-12-27T14:37:12Z

SUMMARY: mode=run exit=0 signal=1 log_lines=229 log=/tmp/pipeline/032-quiz-cookie-redesign-builder-test.log
 Test Files  76 passed (76)
      Tests  405 passed (405)
   Duration  13.87s
full log: §Raw log: full test suite

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2026-12-27T14:37:24Z

> rexiai-website@0.0.0 lint
> eslint .

/home/dbueno/projects/rexiAI/src/__tests__/AC-031-03-login-logout.test.ts
  3:1  warning  `../../api/admin` import should occur after import of `../../api/_lib/admin/logout`  import/order
/home/dbueno/projects/rexiAI/src/__tests__/AC-031-05-session-config.test.ts
  3:1  warning  `../../api/admin` import should occur after import of `../../api/_lib/admin/session`  import/order
/home/dbueno/projects/rexiAI/src/__tests__/AC-031-10-ad-metrics.test.ts
  8:1  warning  `../domain/adminSession` import should occur before import of `../domain/adNoteValidation`  import/order
/home/dbueno/projects/rexiAI/src/components/admin/AdNoteForm.tsx
  11:1  warning  `./adFieldConfigs` import should occur before import of `./AdFieldGroup`  import/order
/home/dbueno/projects/rexiAI/src/components/admin/adminApi.ts
  2:1  warning  `../../domain/adminWeek` type import should occur before type import of `../../domain/adTypes`  import/order
/home/dbueno/projects/rexiAI/src/pages/Login.tsx
  5:1  warning  `../components/admin/adminApi` import should occur before import of `../components/admin/AdminTabs`  import/order
/home/dbueno/projects/rexiAI/tests/e2e/landing.e2e.ts
   27:3  warning  Unexpected console statement  no-console
   32:5  warning  Unexpected console statement  no-console
  381:5  warning  Unexpected console statement  no-console
  398:3  warning  Unexpected console statement  no-console
/home/dbueno/projects/rexiAI/tests/e2e/quiz-and-cookies.e2e.ts
   19:3  warning  Unexpected console statement  no-console
   24:5  warning  Unexpected console statement  no-console
  320:5  warning  Unexpected console statement  no-console
  336:3  warning  Unexpected console statement  no-console

✖ 14 problems (0 errors, 14 warnings)
  0 errors and 6 warnings potentially fixable with the `--fix` option.

## Evidence: design-principles gate

command: bash .standards/scripts/check-code-principles.sh -BaseRef main
exit: 0
at: 2026-12-27T14:37:24Z

Checking design principles in: . (tier: production)

--- DRY ---
WARN Possible duplication (2x identical 4-line block, first at ./src/domain/quizQuestionsDataA.ts:68): }, /], /}, /flag: 'orange',

--- YAGNI ---

--- SOLID ---
PASS SOLID-SRP (css): no oversized files
PASS SOLID-OCP (node): no large type-dispatch chains
PASS SOLID-LSP (node): no heavy instanceof dispatch
PASS SOLID-ISP (node): no fat interfaces
PASS SOLID-DIP (java): no domain→infrastructure imports
PASS SOLID-DIP (go): no domain→infrastructure imports
PASS SOLID-DIP (node): no domain→infrastructure imports
PASS SOLID-DIP (python): no domain→infrastructure imports
PASS SOLID-DIP (rust): no domain→infrastructure imports

--- Component-per-file ---
PASS Component-per-file: no violations

--- Property tests ---
PASS Property tests (node): fast-check in use

--- Comments ---

--- Naming ---

--- Null discipline ---
WARN Null-discipline: return null (./src/pages/Resultado.tsx:82)
WARN Null-discipline: return null (./src/pages/routing.ts:42)
WARN Null-discipline: return null (./src/pages/routing.ts:46)
WARN Null-discipline: return null (./src/domain/quizScoringReport.ts:52)
WARN Null-discipline: return null (./src/domain/quizValidation.ts:104)
WARN Null-discipline: return null (./src/domain/quizValidation.ts:110)
WARN Null-discipline: return null (./src/components/quiz/QuizRolField.tsx:36)
WARN Null-discipline: return null (./src/components/CookieConsentBanner.tsx:87)

---------------------------------------------
✔ Design-principles check: 0 FAIL(s), 9 WARN(s).
  WARNs are review hints — verify each before merging.

## Evidence: scenario-to-behavior spot check

command: REXI_E2E_SITE_URL=http://127.0.0.1:4173 node tests/e2e/quiz-and-cookies.e2e.ts
exit: 0
at: 2026-12-27T14:37:19Z

2026-12-27T14:37:16.266Z [e2e:quiz-and-cookies] ok: AC-032-25: banner link is /privacy (got /privacy)
2026-12-27T14:37:16.266Z [e2e:quiz-and-cookies] ok: AC-032-25: buttons >= 44px
2026-12-27T14:37:16.266Z [e2e:quiz-and-cookies] ok: AC-032-25: Meta Pixel absent before consent
2026-12-27T14:37:16.523Z [e2e:quiz-and-cookies] ok: AC-032-28: no horizontal overflow on / with banner at 1280px (1265/1280)
2026-12-27T14:37:16.785Z [e2e:quiz-and-cookies] ok: AC-032-28: no horizontal overflow on / with banner at 390px (375/390)
2026-12-27T14:37:17.049Z [e2e:quiz-and-cookies] ok: AC-032-25: consent persisted as accepted
2026-12-27T14:37:17.053Z [e2e:quiz-and-cookies] ok: AC-032-25 footer reopens cookie banner
2026-12-27T14:37:17.568Z [e2e:quiz-and-cookies] ok: AC-032-28: no horizontal overflow on /quiz at 1280px (1265/1280)
2026-12-27T14:37:17.826Z [e2e:quiz-and-cookies] ok: AC-032-28: no horizontal overflow on /quiz at 390px (375/390)
2026-12-27T14:37:18.084Z [e2e:quiz-and-cookies] ok: AC-032-26: quiz subtitle present
2026-12-27T14:37:18.086Z [e2e:quiz-and-cookies] ok: AC-032-26: initial progress is 17%
2026-12-27T14:37:18.690Z [e2e:quiz-and-cookies] ok: AC-032-26 navigated to /result
2026-12-27T14:37:18.949Z [e2e:quiz-and-cookies] ok: AC-032-28: no horizontal overflow on /result at 1280px (1265/1280)
2026-12-27T14:37:19.237Z [e2e:quiz-and-cookies] ok: AC-032-28: no horizontal overflow on /result at 390px (375/390)
2026-12-27T14:37:19.494Z [e2e:quiz-and-cookies] ok: AC-032-27: ES result shows 28.800 €
2026-12-27T14:37:19.494Z [e2e:quiz-and-cookies] ok: AC-032-27: ES result shows 576
2026-12-27T14:37:19.494Z [e2e:quiz-and-cookies] ok: AC-032-27: ES result shows 72
2026-12-27T14:37:19.495Z [e2e:quiz-and-cookies] ok: AC-032-27: ES result shows Entorno corporativo
2026-12-27T14:37:19.495Z [e2e:quiz-and-cookies] ok: AC-032-27: ES result shows Carga manual y escala
2026-12-27T14:37:19.496Z [e2e:quiz-and-cookies] ok: AC-032-27: Cal.com iframe present
2026-12-27T14:37:19.512Z [e2e:quiz-and-cookies] ok: AC-032-27: EN categories rendered
2026-12-27T14:37:19.512Z [e2e:quiz-and-cookies] ok: AC-032-27: EN QuizFooter rendered
2026-12-27T14:37:19.787Z [e2e:quiz-and-cookies] ok: AC-032-27 legacy /resultado alias renders
2026-12-27T14:37:19.787Z [e2e:quiz-and-cookies] AC-032-25…28 PASSED

No unaccounted behavior found in the diff.

## Raw log: full test suite

command: npm test
exit: 0
at: 2026-12-27T14:37:12Z

 ✓ src/__tests__/AC-027-privacy-analytics-disclosure.test.ts (2 tests) 4ms
 ✓ src/__tests__/AC-027-security-headers.test.ts (3 tests) 5ms
 ✓ src/__tests__/config-api.test.ts (3 tests) 6ms
 ✓ src/__tests__/AC-023-static-html.test.ts (2 tests) 4ms
 ✓ src/__tests__/api-function-budget.test.ts (3 tests) 4ms

 Test Files  76 passed (76)
      Tests  405 passed (405)
   Start at  15:36:58
   Duration  13.87s (environment 59%, tests 26%, setup 7%, import 5%, transform 2%, worker 1%)

Full raw log retained at `/tmp/pipeline/032-quiz-cookie-redesign-builder-test.log` (229 lines).
