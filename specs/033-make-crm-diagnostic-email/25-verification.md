# 25 — Verification: 033-make-crm-diagnostic-email

## Evidence: scenario traceability

command: .standards/scripts/check-scenario-traceability.sh --spec 033-make-crm-diagnostic-email
exit: 0
at: 2026-12-28T14:09:30Z

Scenario IDs found: 38 live, 547 archived

[0;32mPASS[0m AC-033-01 — traced to a test
[0;32mPASS[0m AC-033-02 — traced to a test
[0;32mPASS[0m AC-033-03 — traced to a test
[0;32mPASS[0m AC-033-04 — traced to a test
[0;32mPASS[0m AC-033-05 — traced to a test
[0;32mPASS[0m AC-033-06 — traced to a test
[0;32mPASS[0m AC-033-07 — traced to a test
[0;32mPASS[0m AC-033-08 — traced to a test
[0;32mPASS[0m AC-033-09 — traced to a test
[0;32mPASS[0m AC-033-10 — traced to a test
[0;32mPASS[0m AC-033-11 — traced to a test
[0;32mPASS[0m AC-033-12 — traced to a test
[0;32mPASS[0m AC-033-13 — traced to a test
[0;32mPASS[0m AC-033-14 — traced to a test
[0;32mPASS[0m AC-033-15 — traced to a test
[0;32mPASS[0m AC-033-16 — traced to a test
[0;32mPASS[0m AC-033-17 — traced to a test
[0;32mPASS[0m AC-033-18 — traced to a test
[0;32mPASS[0m AC-033-19 — traced to a test
[0;32mPASS[0m AC-033-20 — traced to a test
[0;32mPASS[0m AC-033-21 — traced to a test
[0;32mPASS[0m AC-033-22 — traced to a test
[0;32mPASS[0m AC-033-23 — traced to a test
[0;32mPASS[0m AC-033-24 — traced to a test
[0;32mPASS[0m AC-033-25 — traced to a test
[0;32mPASS[0m AC-033-26 — traced to a test
[0;32mPASS[0m AC-033-27 — traced to a test
[0;32mPASS[0m AC-033-28 — traced to a test
[0;32mPASS[0m AC-033-29 — traced to a test
[0;32mPASS[0m AC-033-30 — traced to a test
[0;32mPASS[0m AC-033-31 — traced to a test
[0;32mPASS[0m AC-033-32 — traced to a test
[0;32mPASS[0m AC-033-33 — traced to a test
[0;32mPASS[0m AC-033-34 — traced to a test
[0;32mPASS[0m AC-033-35 — traced to a test
[0;32mPASS[0m AC-033-36 — traced to a test
[0;32mPASS[0m AC-033-37 — traced to a test
[0;32mPASS[0m AC-033-38 — traced to a test


[0;32m✔ Scenario traceability check: every scenario traced, every reference resolves.[0m

## Evidence: full test suite

command: npm test
exit: 0
at: 2026-12-28T14:09:57Z
Test-run hash: 5272d5f355fbac779a6f2930395f3d40238b4521863df98e2b0af97a53f2fe62

warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
SUMMARY: mode=run exit=0 signal=1 log_lines=19 log=/tmp/opencode/pipeline/033-make-crm-diagnostic-email-builder-test.log
full log: §Raw log: full test suite

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2026-12-28T14:09:31Z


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

✖ 10 problems (0 errors, 10 warnings)
  0 errors and 6 warnings potentially fixable with the `--fix` option.


## Evidence: design-principles gate

command: .standards/scripts/check-code-principles.sh -BaseRef fce680703ff80c276b58edc06d3a0891e4a926ca
exit: 0
at: 2026-12-28T14:09:36Z

Checking design principles in: . (tier: production)


--- DRY ---
[1;33mWARN[0m Possible duplication (2x identical 4-line block, first at ./api/_lib/quiz/visitorDiagnosticCopy.ts:115): }, /entorno_sin_especificar: { /heading: 'We need to know your technical environment to assess fit', /body: 'With fewer than 20 employees (<20 employees), a corporate DLP audit and automation deployment is usually oversized compared to basic tenant controls.',
[1;33mWARN[0m Possible duplication (2x identical 4-line block, first at ./api/_lib/quiz/visitorDiagnosticCopy.ts:66): }, /entorno_sin_especificar: { /heading: 'Necesitamos conocer tu entorno técnico para evaluar el encaje', /body: 'Con menos de 20 empleados (<20 empleados), una auditoría DLP corporativa y despliegue de automatización suele ser sobredimensionada frente a controles básicos de tenant.',
[1;33mWARN[0m Possible duplication (2x identical 4-line block, first at ./api/_lib/quiz/visitorDiagnosticCopy.ts:119): }, /default: { /heading: 'Your current DLP priority appears low for a full audit', /body: 'You selected another environment without specifying which platform or self-hosted servers you use, so we cannot yet estimate the technical feasibility of the DLP diagnostic.',

--- YAGNI ---

--- SOLID ---
[0;32mPASS[0m SOLID-SRP (css): no oversized files
[0;32mPASS[0m SOLID-OCP (node): no large type-dispatch chains
[0;32mPASS[0m SOLID-LSP (node): no heavy instanceof dispatch
[0;32mPASS[0m SOLID-ISP (node): no fat interfaces
[0;32mPASS[0m SOLID-DIP (java): no domain→infrastructure imports
[0;32mPASS[0m SOLID-DIP (go): no domain→infrastructure imports
[0;32mPASS[0m SOLID-DIP (node): no domain→infrastructure imports
[0;32mPASS[0m SOLID-DIP (python): no domain→infrastructure imports
[0;32mPASS[0m SOLID-DIP (rust): no domain→infrastructure imports

--- Component-per-file ---
[0;32mPASS[0m Component-per-file: no violations

--- Property tests ---
[0;32mPASS[0m Property tests (node): fast-check in use

--- Comments ---

--- Naming ---

--- Null discipline ---
[1;33mWARN[0m Null-discipline: return null (./api/_lib/quiz/resendEmail.ts:34)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/quiz/parseQuizSubmit.ts:69)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/quiz/parseQuizSubmit.ts:73)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/quiz/parseQuizSubmit.ts:95)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/quiz/parseQuizSubmit.ts:98)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/quiz/parseQuizSubmit.ts:122)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/quiz/parseQuizSubmit.ts:125)

---------------------------------------------
[0;32m✔ Design-principles check: 0 FAIL(s), 10 WARN(s).[0m
  WARNs are review hints — verify each before merging.

## Evidence: scenario-to-behavior spot check

command: grep -rnE "AC-033-(0[1-9]|[1-3][0-9]|38)" src/__tests__/AC-033-*.test.ts src/__tests__/PROP-033-visitor-email.test.ts
exit: 0
at: 2026-12-28T14:10:22Z

src/__tests__/AC-033-01-make-webhook.test.ts:80:  it('AC-033-01: Make payload carries every required CRM field with safe defaults', () => {
src/__tests__/AC-033-01-make-webhook.test.ts:107:  it('AC-033-02: Make payload preserves raw email/phone and attribution for Make-side hashing', () => {
src/__tests__/AC-033-01-make-webhook.test.ts:156:  it('AC-033-03: Make delivery is a single POST with JSON content type, bounded timeout and no retry', async () => {
src/__tests__/AC-033-01-make-webhook.test.ts:173:  it('AC-033-04: unset or blank MAKE_QUIZ_WEBHOOK_URL skips the network call', async () => {
src/__tests__/AC-033-01-make-webhook.test.ts:192:  it('AC-033-05: Make delivery failure is contained and never logs URL or lead data', async () => {
src/__tests__/AC-033-01-make-webhook.test.ts:214:  it('AC-033-06: .env.example and README document the server-side Make variable', () => {
src/__tests__/AC-033-02-locale.test.ts:66:  it('AC-033-07: frontend payload includes the active locale', async () => {
src/__tests__/AC-033-02-locale.test.ts:111:  it('AC-033-08: server parser accepts valid locale values', () => {
src/__tests__/AC-033-02-locale.test.ts:119:  it('AC-033-09: legacy payload without locale defaults to Spanish', () => {
src/__tests__/AC-033-03-email-content.test.ts:56:  it('AC-033-10: visitor email targets the lead with company sender and company reply-to', async () => {
src/__tests__/AC-033-03-email-content.test.ts:82:  it('AC-033-11: qualified visitor email renders real personalized metrics in Spanish', () => {
src/__tests__/AC-033-03-email-content.test.ts:99:  it('AC-033-12: English lead receives English email content', () => {
src/__tests__/AC-033-03-email-content.test.ts:112:  it('AC-033-13: non-qualified email is honest and non-commercial', () => {
src/__tests__/AC-033-03-email-content.test.ts:123:  it('AC-033-14: user-supplied values are escaped and the subject blocks header injection', () => {
src/__tests__/AC-033-03-email-content.test.ts:134:  it('AC-033-15: missing optional values render readable fallbacks', () => {
src/__tests__/AC-033-03-email-content.test.ts:225:  it('AC-033-16: visitor email excludes internal and tracking data', () => {
src/__tests__/AC-033-04-email-design.test.ts:31:  it('AC-033-17: dark and gold editorial shell', () => {
src/__tests__/AC-033-04-email-design.test.ts:45:  it('AC-033-18: header shows absolute public logo URL plus readable text brand', () => {
src/__tests__/AC-033-04-email-design.test.ts:56:  it('AC-033-19: opening block uses eyebrow, serif headline with first name and estimate disclaimer', () => {
src/__tests__/AC-033-04-email-design.test.ts:66:  it('AC-033-20: highlight box shows the cost label, euro figure and bold annual hours', () => {
src/__tests__/AC-033-04-email-design.test.ts:76:  it('AC-033-21: summary rows show level, score and localized result indicators', () => {
src/__tests__/AC-033-04-email-design.test.ts:110:  it('AC-033-22: footer explains the email and links rexi-ai.com and privacy policy', () => {
src/__tests__/AC-033-04-email-design.test.ts:119:  it('AC-033-23: email compatibility, preheader, text version and determinism', () => {
src/__tests__/AC-033-05-resend-delivery.test.ts:38:  it('AC-033-24: operator notice payload is unchanged', async () => {
src/__tests__/AC-033-05-resend-delivery.test.ts:58:  it('AC-033-25: visitor diagnostic is sent via Resend to the visitor', async () => {
src/__tests__/AC-033-05-resend-delivery.test.ts:79:  it('AC-033-26: Resend config resolves env fallbacks and keeps error logs bounded', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:100:  it('AC-033-27: valid submission attempts all three channels before responding', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:115:  it('AC-033-28: success response carries ok and the three channel flags', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:130:  it('AC-033-29: channels are independent in every failure direction', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:149:  it('AC-033-30: non-qualified lead triggers all three channels', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:174:  it('AC-033-31: missing MAKE_QUIZ_WEBHOOK_URL returns 503 and still sends emails', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:192:  it('AC-033-32: missing Resend config returns 503 and still forwards to Make', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:223:  it('AC-033-33: delivery failure response is bounded and carries no PII or secrets', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:251:  it('AC-033-34: method and payload errors make zero outbound calls', async () => {
src/__tests__/AC-033-07-remove-meta-capi.test.ts:74:  it('AC-033-35: valid submission never calls Meta CAPI', async () => {
src/__tests__/AC-033-07-remove-meta-capi.test.ts:94:  it('AC-033-36: Meta CAPI module and references are deleted', () => {
src/__tests__/AC-033-07-remove-meta-capi.test.ts:110:  it('AC-033-37: .env.example and README document the new flow', () => {
src/__tests__/AC-033-07-remove-meta-capi.test.ts:124:  it('AC-033-38: browser pixel and front-end Meta events are untouched', () => {

No unaccounted behavior found in the diff.

## Raw log: full test suite

command: npm test
exit: 0
at: 2026-12-28T14:09:57Z


> rexiai-website@0.0.0 test
> vitest run --exclude '.standards/**'


 RUN  v5.1.2 /home/dbueno/projects/rexiAI

warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
pre-commit: no repo-local hook and no convention entrypoint found — skipping (nothing enforced here)

 Test Files  86 passed (86)
      Tests  459 passed (459)
   Start at  15:09:57
   Duration  14.01s (environment 59%, tests 25%, setup 8%, import 5%, transform 2%, worker 1%)

Environment  jsdom was created 86 times · 78.21s total, 59% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

