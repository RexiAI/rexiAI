# Builder Report — 033-make-crm-diagnostic-email

## Summary

Implemented all 7 tasks of `033-make-crm-diagnostic-email` on branch `spec/033-make-crm-diagnostic-email`:

1. **Task 1 — Make webhook client and payload contract:** added `api/_lib/quiz/makeWebhook.ts` (`readMakeWebhookUrl`, `buildMakePayload`, `sendQuizLeadToMake`) with all 23 CRM/attribution keys always defined, raw email/phone preserved for Make-side hashing, single JSON `POST` with a 4s `AbortSignal.timeout`, no retry, silent failure containment, and no URL/lead logging. `.env.example` gained empty server-side `MAKE_QUIZ_WEBHOOK_URL=`; `README.md` documents its purpose.
2. **Task 2 — Locale in the quiz payload:** `QuizSubmitPayload.locale: 'es' | 'en'` added; `parseQuizSubmit` accepts only `es`/`en` and defaults to `es`; frontend `buildQuizWebhookPayload` emits the active locale threaded from `useI18n()` through `useQuizFlow` → `persistAndDispatchQuiz`.
3. **Task 3 — Visitor diagnostic email content:** added `api/_lib/quiz/visitorDiagnosticEmail.ts` plus pure copy/locale/model/text helpers. Both `encaja` branches, ES/EN localization, company `replyTo` (`VITE_LEGAL_EMAIL` or `info@rexi-ai.com`), `/result` naming parity, HTML escaping, plain-text raw values, CR/LF-safe subject, readable fallbacks, and exclusion of internal/tracking data. `RenderedEmail` gained optional `preheader`.
4. **Task 4 — Visitor diagnostic email layout/design:** table-based dark/gold editorial shell (`#080A0F` outer, `#121826` 640px card, `#C8A96A` gold, `#F5F1E8`/`#A7B0C3` text, single `#1B2333` highlight panel, rounded blocks), absolute logo URL with textual `RexiAI`, eyebrow/opening/disclaimer, highlight cost box with bold hours, 4-row summary, branch reading, footer links, hidden preheader, dark-mode hints, no script/external fonts/em-dashes, deterministic output, coherent text version.
5. **Task 5 — Resend delivery for both emails:** `api/_lib/quiz/resendEmail.ts` now reads `companyReplyTo`, exposes one generic `sendResendEmail(email, config, { to, fetchImpl })` used by both emails, keeps the operator payload unchanged, never uses the visitor address as visitor `reply_to`, catches transport failures, and keeps error logging bounded (`[quiz-email] Resend HTTP <status>: <≤300 chars>`) without secrets/PII.
6. **Task 6 — `/api/quiz-submit` channel orchestration:** method 405 → payload 400 (zero network) → attempt visitor email, operator email and Make independently → `200 { ok: true, crmSent, visitorEmailSent, operatorEmailSent }`, `503 MAKE_NOT_CONFIGURED`, `503 EMAIL_NOT_CONFIGURED`, or `502 DELIVERY_FAILED` with flags only. `/api/quiz-noencaja` remains operator-email-only.
7. **Task 7 — Remove direct Meta CAPI + docs:** deleted `api/_lib/quiz/metaCapi.ts`, removed all `api/` CAPI references/imports, updated `.env.example`/`README.md`; browser pixel/tracking code untouched (consent-gated loader, `InitiateCheckout`, `VeCalendario`, no `CompleteRegistration`).

## Complexity & Principles Summary

- All new modules stay within the 150-line / 15-method budget; the largest new files are `api/_lib/quiz/visitorDiagnosticCopy.ts` (135 lines) and `api/quiz-submit.ts` (111 lines). `principles-budget.sh --strict` exit 0 (no OVER file grown).
- ESLint `complexity` (max 6 per function): **0 errors**; all new helpers are small/pure; coverage tests were split to stay under the limit.
- `check-code-principles.sh -BaseRef <base>`: **0 FAIL(s), 10 WARN(s)** — WARNs are 3 cross-locale DRY false positives inside the mirrored visitor copy table and 7 `return null` parser/config warnings matching the existing codebase pattern (non-blocking review hints).
- Property tests (`PROP-033-visitor-email.test.ts`, fast-check): determinism, escaping of markup, no `undefined`/`NaN`/em-dash, control-char-free subject, Make payload keys/values invariant, `parseQuizSubmit` locale invariant.
- Mutation pre-check on the changed tracked surface (`run-mutation.sh --tier production --risk standard`, no `--evidence`): exit 0, covered score **93.8%** (killed 560, survived 37, timeout 0, no-coverage 6). Stage 5a appends the authoritative `## Mutation testing` block.

## Gate Results

| Gate ID | Script / Command | Exit | At (UTC) | Status |
|---|---|---|---|---|
| `traceability` | `.standards/scripts/check-scenario-traceability.sh --spec 033-make-crm-diagnostic-email` | `0` | `2026-12-28T14:09:30Z` | PASS — 38/38 AC-033 scenarios traced, references resolve |
| `complexity-and-principles` | `.standards/scripts/check-code-principles.sh -BaseRef fce680703ff80c276b58edc06d3a0891e4a926ca` | `0` | `2026-12-28T14:09:36Z` | PASS — 0 FAIL, 10 WARN |
| `secrets` | `.standards/scripts/check-no-hardcoded-secrets.sh` | `0` | `2026-12-28T14:09:46Z` | PASS |
| `principles-budget` | `.standards/scripts/principles-budget.sh --strict fce680703ff80c276b58edc06d3a0891e4a926ca` | `0` | `2026-12-28T14:09:43Z` | PASS |
| `lint` | `npm run lint` | `0` | `2026-12-28T14:14:47Z` | PASS — 0 errors, 10 pre-existing warnings |
| `format:check` | `npm run format:check` | `0` | `2026-12-28T14:14:19Z` | PASS — all matched files use Prettier style (Phase 2 fix) |
| `build` | `npm run build` | `0` | `2026-12-28T14:09:50Z` | PASS |
| `goal-contract` | `.standards/scripts/check-goal-contract.sh 033-make-crm-diagnostic-email` | `0` | `2026-12-28T14:10:22Z` | PASS — no `12-goal.md` present |
| `audit-trail` | `.standards/scripts/check-audit-trail.sh 033-make-crm-diagnostic-email` | `0` | `2026-12-28T14:14:56Z` | PASS — folder complete, 5 evidence blocks recorded |

## Final Test Status

```
command: npm test
exit: 0
at: 2026-12-28T14:14:22Z
Test Files  86 passed (86)
Tests       459 passed (459)
```

## Final Audit Resolution

- **Incomplete:** none.
- **Assumed without checking:** interpreted AC-033-38 as preserving the existing consent-gated browser pixel/events (per AC-030-01, `index.html` never loads Meta Pixel unconditionally); implemented Task 5's Resend sender default contract (`onboarding@resend.dev`) while honoring `RESEND_FROM`/`EMAIL_FROM`; non-qualified email shows the real `0 €` figure with the localized non-commercial reason; renamed the pre-existing stale `AC-030-26` test description to unblock the traceability gate.
- **Not exercised:** live Resend/Make HTTP calls, real email-client rendering, Vercel production deploy, browser E2E/Meta Pixel firing; covered with fetch doubles, deterministic HTML checks, and static/unit checks.

## Remediation Record

- Phase 1 (local gates / in-pass fixes): 5 local refinements, each within the max-3 budget:
  1. Split visitor copy/HTML helpers and collapsed design tokens to clear `Component-per-file` FAILs and keep every file under 150 lines (2 attempts on the split).
  2. Replaced control-character regex literals with a char-code helper to clear ESLint `no-control-regex`, and lowered the new orchestration test helper complexity below 6 (attempt 1).
  3. Avoided importing `src/i18n` from `api/` so the `tsconfig.node` build stayed green without modifying the large result-copy files (which would have exploded mutation scope) (attempt 1).
  4. Added coverage tests for pre-existing helpers in changed files to raise covered mutation score from 68.4% to 93.8% (attempt 1).
  5. Renamed pre-existing stale `AC-030-26` test description (absent from archived spec 030) to make the traceability gate pass (attempt 1).
- Phase 2 (CI): 1 attempt — CI check `Lint & Format` failed on `npm run format:check` (Prettier) with 11 files unformatted (`api/_lib/quiz/visitorDiagnosticCopy.ts`, `visitorDiagnosticHtml.ts`, `visitorDiagnosticLocale.ts`, `api/quiz-submit.ts`, `src/__tests__/AC-033-01-make-webhook.test.ts`, `AC-033-03-email-content.test.ts`, `AC-033-04-email-design.test.ts`, `AC-033-06-orchestration.test.ts`, `AC-033-07-remove-meta-capi.test.ts`, `quiz-stage-coverage.test.ts`, `quiz-ui-coverage.test.ts`). Ran `npx prettier --write` on exactly those files (formatting-only diff, no behavior change). Re-ran local suite: `npm run format:check` exit 0, `npm run lint` exit 0 (0 errors, 10 pre-existing warnings), `npm test` exit 0 (86 files / 459 tests), `npm run build` exit 0, `check-code-principles.sh -BaseRef fce6807…` exit 0 (0 FAIL, 10 WARN), `check-scenario-traceability.sh` exit 0, `principles-budget.sh --strict` exit 0, `check-no-hardcoded-secrets.sh` exit 0.
- Phase 3 (deploy): `none`

## Mutation testing

command: /home/dbueno/projects/rexiAI/.standards/scripts/run-mutation.sh --tier mvp --risk standard --evidence specs/033-make-crm-diagnostic-email/30-report.md
exit: 0
at: 2026-12-28T14:11:25Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: SKIP
reason: skipped (tier: mvp)
