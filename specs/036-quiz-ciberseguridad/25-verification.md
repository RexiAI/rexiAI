# 25-verification — 036-quiz-ciberseguridad

Overall verdict: PASS (preview; not merged, not in production)

## Evidence: scenario traceability

command: .standards/scripts/check-scenario-traceability.sh --spec 036-quiz-ciberseguridad
exit: 0
at: 2026-12-29T10:50:32Z

Scenario IDs found: 137 live, 585 archived

PASS AC-036-01 — traced to a test
PASS AC-036-02 — traced to a test
PASS AC-036-03 — traced to a test
PASS AC-036-04 — traced to a test
PASS AC-036-05 — traced to a test
PASS AC-036-06 — traced to a test

✔ Scenario traceability check: every scenario traced, every reference resolves.

## Evidence: full test suite

command: npm test
exit: 0
at: 2026-12-29T10:50:32Z

110 test files passed, 582 tests passed.

## Evidence: complexity gate

command: npm run lint -- --quiet
exit: 0
at: 2026-12-29T10:50:32Z

ESLint exited 0 with 0 errors.

## Evidence: design-principles gate

command: .standards/scripts/check-code-principles.sh -BaseRef main
exit: 0
at: 2026-12-29T10:50:32Z

Design-principles check: 0 FAIL(s), 5 WARN(s). The initial god-file FAIL for quizQuestions.ts was resolved by splitting the types and question data into quizQuestionsDataA.ts, quizQuestionsDataB.ts and quizTypes.ts.

## Evidence: scenario-to-behavior spot check

command: grep -rnE "AC-036-01|AC-036-04|AC-036-05" src/__tests__
exit: 0
at: 2026-12-29T10:50:32Z

src/__tests__/AC-036-quiz-ciberseguridad.test.ts:56:  it('AC-036-01 — cinco preguntas de ciberseguridad y filtro de entorno', () => {
src/__tests__/AC-036-quiz-ciberseguridad.test.ts:152:  it('AC-036-04 — copy nuevo, resultado de exposición y sin rol', () => {
src/__tests__/AC-036-quiz-ciberseguridad.test.ts:180:  it('AC-036-05 — emails de visitante y operador sin coste/horas y con entorno', () => {

## Evidence: format and build

- `npm run format:check`: exit 0 — all matched files use Prettier code style.
- `npm run build`: exit 0 — emits `dist/index.html`, `dist/quiz.html`, `dist/resultado.html` and `dist/gracias.html`.
- `.standards/scripts/check-no-hardcoded-secrets.sh`: exit 0 — PASS.
- `.standards/scripts/principles-budget.sh --strict`: exit 0 — no changed file OVER.

## Evidence: preview E2E in Brave

Preview: `https://rexi-9pnt1duk2-danielbueno76-4270s-projects.vercel.app` (commit `395ee63`).
Browser: Brave 159.0.8154.113, isolated headless profile.
Script log: `specs/036-quiz-ciberseguridad/verification/preview-e2e.json`.

**55 checks, 0 failed:**

- M365 at 375×548: hero/copy, 4 options, no role, no horizontal overflow, Q2 present, form without cost copy, submit, 4.5 s preparing, result `98/100 · Exposición crítica`, calendar visible and interactive (46 buttons), no euro/hours copy, one webhook POST, zero console/page errors.
- M365 at 1280×900: same checks passed.
- Google Workspace at 1280×900: result `90/100 · Exposición crítica`, calendar visible and interactive, no rejection copy, one webhook POST, zero errors.
- `otro` at 375×548: exit screen shown, no form, no webhook, no stored result; back returns to Q1.

## Evidence: real preview delivery and booking

Using production-shaped payloads against the preview deployment, with synthetic data:

- `POST /api/quiz-submit` → `202`, event `rexiai:quiz:15cc9df3-1359-4d60-ba9d-4f8f1cd02551`.
- Worker: claimed 6, sent 6, retried 0, dead-lettered 0. Channels delivered: email.visitor, email.operator, crm.contact, crm.opportunity, meta.complete, meta.lead.
- Airtable (before booking): contact `reccoMD1h6zJzSz1T`, opportunity `recEUTwAvvB8DADL0`, Stage `Evaluation`, Opportunity Value `0`.
- Signed Cal.com `BOOKING_CREATED` → preview `/api/cal-webhook` → `200 {"ok":true,"duplicate":false}`; worker: claimed 2, sent 2 (`crm.booking`, `meta.schedule`).
- Airtable after booking: contact Booking Status `scheduled`, Booking UID `spec036-embudo-1798541272`, Booking Start `2027-01-22T10:00:00.000Z`; opportunity Stage `Agendado` — **verified**.
- Cleanup: synthetic Airtable contact/opportunity and Neon test rows removed (0 test rows left for `spec036-`).

Not exercised: a real booking created through Cal.com's own UI, cancellation through Cal.com, visual Events Manager, production deployment (autopilot does not merge).
