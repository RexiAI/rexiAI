# 033 — Make CRM + visitor diagnostic email: tasks

Scenario IDs: `AC-033-01`..`AC-033-38`, one file per task in `20-acceptance/` (file prefix = task number).
Design artifact: `15-design.md` (visitor diagnostic email surface — Tasks 3 and 4).

Env vars touched by this spec:
- `MAKE_QUIZ_WEBHOOK_URL` — new server-side Make webhook URL (never `VITE_`, never hardcoded, never logged). Empty in `.env.example`.
- `META_CAPI_TOKEN` — removed from Vercel runtime, `.env.example`, README. `META_PIXEL_ID` stays (browser pixel).
- `RESEND_API_KEY`, `RESEND_FROM` / `EMAIL_FROM`, `OPERATOR_EMAIL` / `EMAIL_TO` — existing Resend config, now used for both the operator notice and the visitor diagnostic email.
- Visitor email `reply_to` mailbox: `info@rexi-ai.com`, configurable through existing `VITE_LEGAL_EMAIL` when set — see Open questions.

Quality constraints across all tasks:
- Cyclomatic complexity ≤ 6 per function; small, modular, pure helpers where possible.
- `npm run lint`, `npm run test`, `npm run build` green; no hardcoded secrets or PII in logs or response bodies.
- Existing operator notice keeps its exact subject, text, HTML and `reply_to` (lead email).

## Task 1 — Make webhook client and payload contract
Module `api/_lib/quiz/makeWebhook.ts` (`buildMakePayload`, `readMakeWebhookUrl`, `sendQuizLeadToMake`).

- `readMakeWebhookUrl()` reads `process.env.MAKE_QUIZ_WEBHOOK_URL`, trims it, and returns `''` when unset.
- `buildMakePayload(lead: QuizSubmitPayload)` returns a plain object with every key always present (never `undefined`): `nombre`, `empresa`, `email`, `telefono`, `rol`, `answers`, `score`, `nivel`, `encaja`, `horas_anuales`, `dias_laborables_anuales`, `coste_oportunidad`, `disqualify_reason`, `entorno_otro`, `tags`, `locale`, and attribution `utm_source`, `utm_medium`, `utm_campaign`, `fbclid`, `fbp`, `fbc`, `event_source_url`. Missing scalar fields fall back to the parser defaults (`''`, `0`, `false`, `[]`, `{}`).
- `email` and `telefono` are sent as received by the quiz (unhashed); no Meta token or credential is included.
- `sendQuizLeadToMake(lead, fetchImpl)` makes exactly one `POST` to the configured URL with `Content-Type: application/json`, an `AbortSignal.timeout(4000)` (bounded 4–8 s), no retry; returns `false` when URL is blank or the request throws / is non-2xx; when URL is blank it performs no network call.
- The URL and payload are never logged.
- `.env.example` gains `MAKE_QUIZ_WEBHOOK_URL=` (empty, server-side comment, not `VITE_`) and `README.md` documents its purpose.

## Task 2 — Locale in the quiz payload (frontend + server parser)
Files `src/domain/quizWebhook.ts`, `src/pages/quizSubmission.ts`, `src/pages/useQuizFlow.ts`, `api/_lib/quiz/parseQuizSubmit.ts`.

- Frontend `buildQuizWebhookPayload` emits `locale: 'es' | 'en'`, threaded from the active `useI18n()` locale through `persistAndDispatchQuiz`.
- `QuizSubmitPayload` gains `locale: 'es' | 'en'`; `parseQuizSubmit` reads `locale`, accepts only `'es'` or `'en'`, and defaults to `'es'` when absent or invalid (backward compatible with old payloads).
- `parseQuizSubmit` still returns `null` for the same invalid inputs as before (missing name, bad email, score out of 0..100).

## Task 3 — Visitor diagnostic email content (both branches, ES/EN, escaping, redaction)
Module `api/_lib/quiz/visitorDiagnosticEmail.ts` exporting `buildVisitorDiagnosticEmail(lead: QuizSubmitPayload): RenderedEmail` (pure, deterministic).

- `to` is the visitor (`lead.email`), `from` uses the existing RexiAI sender (`RESEND_FROM` / `EMAIL_FROM`, default `RexiAI <info@rexi-ai.com>`), `replyTo` is the company mailbox (`info@rexi-ai.com`, env-overridable), never the visitor's own email.
- Content uses the real server-calculated values: first name, score, localized nivel label, `coste_oportunidad` formatted with `formatEuroAmount`, `horas_anuales`, `dias_laborables_anuales`; localized labels re-use the naming/texts of the `/result` page (`RESULT_QUALIFIED_COPY` metrics, localized fit-level badge wording).
- Sent for both `encaja: true` and `encaja: false`; the non-qualified branch is honest and non-commercial (no invented opportunity figure, no booking CTA/promise).
- Language follows `lead.locale` (Spanish default, English for `'en'`).
- Every user-supplied value interpolated into HTML goes through `escapeHtml`; plain-text version contains raw values; `subject` strips CR/LF and control characters (no header injection) and names the diagnostic (visitor name or RexiAI brand).
- Missing optional values (empty nombre, empresa, nivel, zero metrics) render readable fallbacks (`Hola` / `Hello` greeting, localized unknown level, `0 €`).
- Visitor email contains no internal `tags`, no raw `disqualify_reason`, no UTM/`fbclid`/`fbp`/`fbc`/`event_source_url`, no tokens, no operator-only fields.

## Task 4 — Visitor diagnostic email HTML/text layout and visual design
Module(s) under `api/_lib/quiz/` (pure section helpers) implementing `15-design.md` for the visitor email; `RenderedEmail.html` / `.text` / `.subject` / preheader.

- Dark/gold editorial shell from `15-design.md`: near-black outer background, centered dark card max-width 600–640 px, warm gold accent (#C8A96A), off-white primary text, muted grey-lilac secondary text, rounded blocks.
- Header with RexiAI logo (`https://www.rexi-ai.com/logo.png`, absolute public URL, `alt="RexiAI"`) plus textual brand name readable with images blocked.
- Opening block: gold uppercase eyebrow «TU DIAGNÓSTICO», serif headline with the visitor's first name, short paragraph stating it is an estimate from their own answers, not an audit.
- Highlight box: slightly lighter panel, gold uppercase label «COSTE DE OPORTUNIDAD ANUAL», large Spanish-formatted euro figure, supporting line with the annual hours in bold.
- Summary block: label/value rows for nivel and puntuación plus the localized indicators from `/result` (annual cost, manual hours, equivalent working days, exposure index); branch-appropriate short reading without invented figures.
- Footer: why the email was received, link to `https://www.rexi-ai.com` and the privacy policy URL; no generic "system email" copy.
- Compatibility: table-based layout, inline styles plus progressive `<style>`, max-width fluid on mobile, no JavaScript, no external fonts (system serif/sans stacks with fallbacks), images with `alt`, dark-mode-friendly (`color-scheme`/`supported-color-schemes`), hidden preheader, complete coherent `text` version, no relative/local resource URLs, deterministic output, no em-dashes in copy.

## Task 5 — Resend delivery for both emails
Module `api/_lib/quiz/resendEmail.ts`.

- Config reads `RESEND_API_KEY`, sender `RESEND_FROM || EMAIL_FROM || onboarding@resend.dev`, operator recipient `OPERATOR_EMAIL || EMAIL_TO`, company reply mailbox (`VITE_LEGAL_EMAIL || info@rexi-ai.com`).
- Generic send helper accepts explicit `to` and uses `RenderedEmail.replyTo`; both the operator notice and the visitor diagnostic go through the same Resend endpoint (`https://api.resend.com/emails`).
- Operator email payload is byte-identical to today (subject `[RexiAI Quiz] …`, `<p>` body, `to: [operator]`, `reply_to: lead.email`).
- Visitor email payload has `to: [lead.email]` and `reply_to` = company mailbox (never `lead.email`).
- Resend error logging stays bounded (`[quiz-email] Resend HTTP <status>: <≤300 chars>`) and never logs the API key, the webhook URL or PII.

## Task 6 — `/api/quiz-submit` independent channel orchestration
File `api/quiz-submit.ts`.

- Order: method check (405) → payload validation (400) → read configs → attempt every configured channel (visitor email, operator email, Make) before responding → respond with per-channel result flags.
- 405 and 400 perform **zero** outbound network calls.
- Success (all configured channels attempted and succeeded): `200 { ok: true, crmSent, visitorEmailSent, operatorEmailSent }`, all `true`.
- Channels are independent: visitor email failure does not prevent operator email or Make; operator email failure does not prevent visitor email or Make; Make failure does not prevent either email. All three are always attempted when their config exists.
- `encaja: false` submissions hit the same three channels.
- Missing `MAKE_QUIZ_WEBHOOK_URL`: emails still attempted; response `503` with `{ error: { code: 'MAKE_NOT_CONFIGURED', message }, crmSent: false, visitorEmailSent, operatorEmailSent }`.
- Missing Resend config: Make still attempted when configured; response `503` with `{ error: { code: 'EMAIL_NOT_CONFIGURED', message }, crmSent, visitorEmailSent: false, operatorEmailSent: false }`. When both configs are missing, `EMAIL_NOT_CONFIGURED` wins (checked first) and no network call is made.
- Any attempted channel failure (with config present): response `502` with `{ error: { code: 'DELIVERY_FAILED', message }, crmSent, visitorEmailSent, operatorEmailSent }`; body contains only flags, no PII, no secrets, no upstream error text.
- `/api/quiz-noencaja` is unchanged (operator email only, no Make, no visitor email) and still returns `200 { ok: true }`.

## Task 7 — Remove direct Meta CAPI from Vercel and update docs
Files `api/quiz-submit.ts`, `api/_lib/quiz/metaCapi.ts` (deleted), `.env.example`, `README.md`, tests.

- `api/quiz-submit.ts` no longer imports or calls any Meta CAPI code; `api/_lib/quiz/metaCapi.ts` is deleted.
- No file under `api/` contains `graph.facebook.com`, `META_CAPI_TOKEN`, or `META_PIXEL_ID` CAPI usage; a valid `/api/quiz-submit` request makes no network call to any Meta URL.
- `META_CAPI_TOKEN` removed from `.env.example` and `README.md`; `README.md` documents the new flow (Make is the CRM/Meta orchestrator; Resend sends the operator notice and the visitor diagnostic). `META_PIXEL_ID` stays documented as the browser pixel.
- Front-end Meta Pixel and events (`PageView`, `InitiateCheckout`, `VeCalendario`, `index.html` pixel/noscript) are untouched.

## Resolved decisions (human gate)

- Visitor email `reply_to`: confirmed `VITE_LEGAL_EMAIL` when set (it is `info@rexi-ai.com` in production and in `.env.example`) with fallback to the constant `info@rexi-ai.com`. It is never the visitor's own address. Ready for `/build`.
