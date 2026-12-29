# 25-verification — 035-migracion-template-ia-founders

Overall verdict: PASS

## Evidence: scenario traceability

command: .standards/scripts/check-scenario-traceability.sh --spec 035-migracion-template-ia-founders
exit: 0
at: 2026-12-28T22:09:41Z

Scenario IDs found: 131 live, 585 archived

PASS AC-035-01 — traced to a test
PASS AC-035-02 — traced to a test
PASS AC-035-03 — traced to a test
PASS AC-035-04 — traced to a test
PASS AC-035-05 — traced to a test
PASS AC-035-06 — traced to a test
PASS AC-035-07 — traced to a test
PASS AC-035-08 — traced to a test
PASS AC-035-09 — traced to a test
PASS AC-035-10 — traced to a test
PASS AC-035-11 — traced to a test
PASS AC-035-12 — traced to a test
PASS AC-035-13 — traced to a test
PASS AC-035-14 — traced to a test
PASS AC-035-15 — traced to a test
PASS AC-035-16 — traced to a test
PASS AC-035-17 — traced to a test
PASS AC-035-18 — traced to a test
PASS AC-035-19 — traced to a test
PASS AC-035-20 — traced to a test
PASS AC-035-21 — traced to a test
PASS AC-035-22 — traced to a test
PASS AC-035-23 — traced to a test
PASS AC-035-24 — traced to a test
PASS AC-035-25 — traced to a test
PASS AC-035-26 — traced to a test
PASS AC-035-27 — traced to a test
PASS AC-035-28 — traced to a test
PASS AC-035-29 — traced to a test
PASS AC-035-30 — traced to a test
PASS AC-035-31 — traced to a test
PASS AC-035-32 — traced to a test
PASS AC-035-33 — traced to a test
PASS AC-035-34 — traced to a test
PASS AC-035-35 — traced to a test
PASS AC-035-36 — traced to a test
PASS AC-035-37 — traced to a test
PASS AC-035-38 — traced to a test
PASS AC-035-39 — traced to a test
PASS AC-035-40 — traced to a test
PASS AC-035-41 — traced to a test
PASS AC-035-42 — traced to a test
PASS AC-035-43 — traced to a test
PASS AC-035-44 — traced to a test
PASS AC-035-45 — traced to a test


✔ Scenario traceability check: every scenario traced, every reference resolves.

## Evidence: full test suite

command: npm test
exit: 0
at: 2026-12-28T22:09:41Z

warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
SUMMARY: mode=run exit=0 signal=1 log_lines=19 log=/tmp/opencode/035-full-test-suite.log
full log: §Raw log: full test suite

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2026-12-28T22:09:41Z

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

/home/dbueno/projects/rexiAI/src/funnel/local.ts
  17:3  warning  Unexpected console statement  no-console

/home/dbueno/projects/rexiAI/src/pages/Login.tsx
  5:1  warning  `../components/admin/adminApi` import should occur before import of `../components/admin/AdminTabs`  import/order

/home/dbueno/projects/rexiAI/tests/e2e/landing.e2e.ts
   27:3  warning  Unexpected console statement  no-console
   32:5  warning  Unexpected console statement  no-console
  381:5  warning  Unexpected console statement  no-console
  398:3  warning  Unexpected console statement  no-console

✖ 11 problems (0 errors, 11 warnings)
  0 errors and 6 warnings potentially fixable with the `--fix` option.

## Evidence: design-principles gate

command: .standards/scripts/check-code-principles.sh -BaseRef 7fdcc40
exit: 0
at: 2026-12-28T22:09:41Z

Checking design principles in: . (tier: production)


--- DRY ---
WARN Possible duplication (4x identical 4-line block, first at ./anteriores/src/domain/quizQuestionsDataA.ts:68): }, /], /}, /flag: 'orange',
WARN Possible duplication (4x identical 4-line block, first at ./anteriores/src/domain/quizTracking.ts:13): type StorageLike, /} from './quizAttributionStore.js' /export { /type AttributionData,
WARN Possible duplication (4x identical 4-line block, first at ./anteriores/src/domain/quizTracking.ts:11): type AttributionData, /type StorageLike, /} from './quizAttributionStore.js' /readAttribution,
WARN Possible duplication (4x identical 4-line block, first at ./anteriores/src/domain/quizCategoryCopy.ts:6): readonly score: number /readonly level: ExposureLevel /readonly summary: string /readonly name: string
WARN Possible duplication (4x identical 4-line block, first at ./anteriores/src/domain/quizScoringReport.ts:30): readonly nivel: FitLevel /readonly horasAnuales: number /readonly diasLaborablesAnuales: number /readonly encaja: boolean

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
WARN Naming: noise word in type name (AttributionData) (./anteriores/src/domain/quizAttributionStore.ts:3)
WARN Naming: single-character identifier (r) (./anteriores/src/domain/quizAttributionStore.ts:55)
WARN Naming: boolean flag parameter (hasDisqualifier) (./anteriores/src/domain/quizScoring.ts:32)
WARN Naming: boolean flag parameter (hasDisqualifier) (./anteriores/src/domain/quizScoring.ts:47)
WARN Naming: noise word in type name (AttributionData) (./anteriores/src/domain/quizTracking.ts:5)
WARN Naming: noise word in type name (AttributionData) (./anteriores/src/domain/quizTracking.ts:12)
WARN Naming: boolean flag parameter (hasDisqualifier) (./src/funnel/storage.ts:17)

--- Null discipline ---
WARN Null-discipline: null argument (./anteriores/src/pages/usePendingIdempotencyKey.ts:7)
WARN Null-discipline: return null (./anteriores/src/pages/Resultado.tsx:82)
WARN Null-discipline: return null (./anteriores/src/pages/ResultViews.tsx:8)
WARN Null-discipline: return null (./anteriores/src/pages/useQuizFlow.ts:38)
WARN Null-discipline: return null (./anteriores/src/domain/quizTracking.ts:47)
WARN Null-discipline: return null (./anteriores/src/domain/quizScoringReport.ts:52)
WARN Null-discipline: return null (./anteriores/src/domain/quizStorage.ts:45)
WARN Null-discipline: return null (./anteriores/src/domain/quizStorage.ts:131)
WARN Null-discipline: return null (./anteriores/src/domain/quizStorage.ts:136)
WARN Null-discipline: return null (./anteriores/src/domain/quizStorage.ts:141)
WARN Null-discipline: return null (./anteriores/src/domain/quizAttributionStore.ts:38)
WARN Null-discipline: return null (./anteriores/src/domain/quizValidation.ts:104)
WARN Null-discipline: return null (./anteriores/src/domain/quizValidation.ts:110)
WARN Null-discipline: return null (./anteriores/src/components/quiz/QuizRolField.tsx:38)
WARN Null-discipline: return null (./src/funnel/storage.ts:44)
WARN Null-discipline: return null (./src/funnel/storage.ts:67)
WARN Null-discipline: return null (./src/funnel/storage.ts:73)
WARN Null-discipline: return null (./src/funnel/quizPage.ts:42)
WARN Null-discipline: return null (./src/funnel/routes.ts:17)
WARN Null-discipline: return null (./src/funnel/quizPageView.ts:132)

---------------------------------------------
✔ Design-principles check: 0 FAIL(s), 32 WARN(s).
  WARNs are review hints — verify each before merging.

## Evidence: scenario-to-behavior spot check

command: grep -rn "AC-035-12\|AC-035-26\|AC-035-38" src/__tests__/AC-035-*.test.ts
exit: 0
at: 2026-12-28T22:09:41Z

src/__tests__/AC-035-03-quiz-core.test.ts:64:  it('AC-035-12 — puntuación y métricas', () => {
src/__tests__/AC-035-05-resultado-page.test.ts:88:  it('AC-035-26 — encaja: solo agenda, con la cifra y la persona', () => {
src/__tests__/AC-035-07-routing-deploy.test.ts:84:  it('AC-035-38 — el build emite las tres páginas', () => {

No unaccounted behavior found in the diff.

## Raw log: full test suite

command: npm test
exit: 0
at: 2026-12-28T22:09:41Z


> rexiai-website@0.0.0 test
> vitest run --exclude '.standards/**'


 RUN  v5.1.2 /home/dbueno/projects/rexiAI

warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
pre-commit: no repo-local hook and no convention entrypoint found — skipping (nothing enforced here)

 Test Files  109 passed (109)
      Tests  576 passed (576)
   Start at  23:08:21
   Duration  21.50s (environment 55%, tests 31%, setup 7%, import 4%, transform 2%, worker 1%)

Environment  jsdom was created 109 times · 112.58s total, 55% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments


