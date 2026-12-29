# E2E verification — deployed preview

- **Target:** https://rexi-icu3gibox-danielbueno76-4270s-projects.vercel.app
- **Date (UTC):** 2026-12-29
- **Repo state:** branch `spec/035-migracion-template-ia-founders`, clean before verification; no application code edited, no commits made.
- **Harness:** existing Playwright Chromium (headless, `/home/dbueno/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome`), one bounded pass per viewport.
- **Viewports:** `375x548` and `1280x900`.
- **Network mocks:** same-origin `/api/quiz-submit` and `/api/quiz-noencaja` fulfilled with `202 { event_id }`; `connect.facebook.net` and `*.facebook.com` fulfilled locally; `app.cal.com/embed/embed.js` mocked, Cal.com page requests fulfilled locally; all other external requests blocked. No live provider traffic.

## Verdict

**FAIL — 1 confirmed failure (reproduced at both viewports).** Every other requested check passed.

### Confirmed failure: quiz submit sends no webhook POST

- **Expected:** valid submit sends exactly one `POST /api/quiz-submit` with `Content-Type: application/json`, a UUID v4 `Idempotency-Key`, and the quiz payload.
- **Observed:** `0` intercepted webhook requests at both `375x548` and `1280x900`. The preparing screen still appears and `/resultado` still opens, so the failure is silent.
- **Stored state evidence:** `diag_result` was written before navigation with `email=ana@acme.es`, `score=100`, `encaja=true`, answers `servicios/mas-150/mas-15/mas_150/cuanto-antes`.
- **Root cause (source):** `src/domain/webhookRequest.ts:46` sets `fetchImpl: options?.fetchImpl ?? fetch` on a plain config object, then `src/domain/quizWebhook.ts:106` invokes it as a method: `resolved.fetchImpl(target, ...)`. Chrome binds `this` to the config object, so native `fetch` throws `TypeError: Failed to execute 'fetch' on 'Window': Illegal invocation`; `postWebhook` catches the error and returns `false`.
- **Verified in the preview browser:** `({ f: window.fetch }).f('/api/nope', { method: 'POST' })` throws `Illegal invocation`; a standalone `const f = window.fetch; f('/api/nope', ...)` reaches HTTP `404` normally. The app's minified preview bundle contains the same property-call pattern (`i.fetchImpl(r, ...)`).
- **Impact:** lead/contact webhook is never delivered for the qualified quiz branch (and the same `postWebhook` helper is used by the no-encaja follow-up path).

## Passing checks (both viewports)

| Area | Evidence |
|---|---|
| Quiz title / 5 questions | `h1` lead starts `Descubre cuánto dinero estáis perdiendo`; progress `Pregunta 1 de 5` … `Pregunta 5 de 5` with expected titles, then form; no sixth question. Back button visible from question 2. |
| B2B exit | Choosing `No tengo empresa` shows exit screen, hides the form, stores no `diag_result`, sends `0` webhook requests, fires `QuizDescartado`; `Volver` returns to question 1 with no selected option. |
| Form required/optional fields | `Nombre *`, `Email corporativo *`, `WhatsApp *` are required; `Empresa (opcional)` is not required; no `rol` field; default prefix `+34`. Empty submit shows all three field errors and sends no webhook; malformed email and short phone rejected; blank `empresa` accepted. |
| Preparing screen timing | `Preparando tu informe` with 3 steps; still visible at `~2.06s`; navigated to `/resultado` at `4585 ms` (mobile) and `4601 ms` (desktop), matching the 4500 ms delay. |
| Result — agenda only | Qualified screen renders `Hola, Ana`, `2592 horas al año · 129.600 € al año`, agenda heading, Cal.com iframe (`https://cal.com/daniel-bueno-pacheco/diagnostico-rexi-ai`, configured in preview), prefill `{name: "Ana Prueba", email: "ana@acme.es", attendeePhoneNumber: "+34611222333"}`. Only header/persona/agenda/legal blocks; no video, form, prices, or report. |
| Gracias — WhatsApp only | Banner `Responde a nuestro WhatsApp para asegurar la llamada` and WhatsApp-only copy; greeting `Gracias por agendar, Ana`; future seeded appointment visible; no video, iframe, form, or inputs; `0` fetch/XHR/API requests. |
| Pixel events | Observed with consent accepted and mocked pixel: `PageView`, `InitiateCheckout`, `QuizPregunta1`–`QuizPregunta5`, `QuizFormularioVisto`, `QuizFormularioEnviado`, `VeAgenda`, `VeCalendario`, `VeGracias`, `QuizDescartado`. **No `CompleteRegistration`, `Lead`, or `Schedule`** in in-page events or intercepted network requests. |
| Viewports | No horizontal overflow on quiz initial/question/form/preparing/exit, resultado, and gracias at `375x548` and `1280x900`. |

## Notes

- No uncaught page errors. One console `404` resource error was observed on the first mobile load (not tied to any requested acceptance check).
- No-encaja follow-up webhook was not exercised; the shared `postWebhook` defect above predicts it is affected as well.
- Request path was corrected to the requested `specs/035-entrega-fiable-embudo/verification`; the repository folder for this branch is `specs/035-migracion-template-ia-founders` (and `034-entrega-fiable-embudo` is a separate spec).
