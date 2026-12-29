# 035 — Migración del embudo de quiz a la plantilla IA Founders Accelerator: tasks

Source: `specs/035-migracion-template-ia-founders/00-informal.md`.
Scenario IDs: `AC-035-01`..`AC-035-45`, one file per task in `20-acceptance/`.
Design: `15-design.md` (UI surface: `/quiz`, `/resultado`, `/gracias`).
Goal contract: omitted — no yes/no verifier command exists on the base branch (no `goal-verify*` script is checked in); this spec uses SDD.

This task list and `20-acceptance/` are the only inputs the Builder may reason from. The scope is this repository (`rexiai-website`). The template at `https://github.com/quico637/quiz-diagnostico-template` is a read-once reference, downloaded to a temporary folder outside the repo (`/tmp/quiz-diagnostico-template`); no template file, no `ejemplo-clinicas-estetica/` folder and no Make blueprint is committed.

## Inventario del embudo actual (what exists on the base branch)

The Builder restates these facts with `path:line` references in Task 1.

**Preguntas (5 + rol).** `src/domain/quizQuestionsDataA.ts`, `quizQuestionsDataB.ts`:
- `entorno` — Microsoft 365 / Google Workspace / Mixto / Otro (free text, `requiresText`).
- `ia_confidencial` — 4 options, no disqualifier.
- `normativa_brechas` — 4 options.
- `horas_manuales` — 4 bands with `horasSemana` (12 / 7,5 / 3,5 / 1).
- `empleados` — Más de 150 / 50-150 / 20-50 / Menos de 20 (`disqualify: true`).
- `rol` — contact-step select (4 options), not a quiz question.

**Formulario (`src/pages/quizSubmission.ts`, `src/domain/quizValidation.ts`).** `nombre`, `email`, `empresa` (optional), `telefono` (`PHONE_PREFIXES` prefix + number; today required only when `evaluateQuiz(...).encaja`), `rol` (required).

**Píxel.** `META_PIXEL_ID = '997407506556234'` (`src/domain/quizMetaEvents.ts`); loading gated on consent (`rexi_cookie_consent === 'accepted'`, `src/domain/cookieConsent.ts`, `src/domain/metaPixelLoader.ts`); page events today: `PageView`, `InitiateCheckout`, `VeCalendario`. No page fires `CompleteRegistration`, `Lead` or `Schedule` (`src/__tests__/AC-030-01-tracking.test.ts`).

**Webhooks.** Quiz → `VITE_QUIZ_WEBHOOK_URL` or `/api/quiz-submit`; no-encaja → `VITE_QUIZ_NOENCAJA_WEBHOOK_URL` or `/api/quiz-noencaja`. Both require the `Idempotency-Key` UUID header (`api/_lib/delivery/quizHttp.ts`) and answer `202 { event_id }`.

**Campos del payload actual (`src/domain/quizWebhook.ts`).** `answers` (object `{entorno, ia_confidencial, normativa_brechas, horas_manuales, empleados}` holding the option key), `entorno_otro`, `score`, `nivel`, `encaja`, `horas_anuales`, `dias_laborables_anuales`, `coste_oportunidad`, `disqualify_reason`, `nombre`, `empresa`, `email`, `telefono`, `rol`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid`, `landing_url`, `query_params`, `fbp`, `fbc`, `event_source_url`, `tags`, `locale`. No-encaja: `nombre`, `email`, `mensaje`, `disqualify_reason`, `score`, `entorno_otro`, `answers`, `utm_source`, `utm_campaign`, `event_source_url`.

**Calendario.** Cal.com `https://cal.com/daniel-bueno-pacheco/30min` (`src/components/quiz/ResultadoQualified.tsx`, override `VITE_CALENDAR_EMBED_URL`), prefilled with `name`, `email` and `attendeePhoneNumber` (`src/domain/quizCalendarUrl.ts`); optional video via `VITE_VSL_EMBED_URL`.

**Puntuación (`src/domain/quizScoring.ts`).** `QUALIFICATION_THRESHOLD = 40`; `WEEKS_PER_YEAR = 48`; `HOURS_PER_WORKDAY = 8`; `HOURLY_OPPORTUNITY_EUR = 50`; red-flag caps `38` (one) and `20` (two or more).

**Almacenamiento.** `diag_result` (`src/domain/quizStorage.ts`), `diag_attrib` (`src/domain/quizAttributionStore.ts`), `rexi_cookie_consent` (`src/domain/cookieConsent.ts`).

## Contratos fijos de la versión nueva

### Rutas y archivos

| File (repo root) | Published path | Notes |
|---|---|---|
| `quiz.html` | `/quiz` | 5 questions → form → «Preparando tu informe» → `/resultado` |
| `resultado.html` | `/resultado` (and `/result` by redirect) | agenda only; no-encaja branch with its follow-up form |
| `gracias.html` | `/gracias` | only asks for a WhatsApp reply; no video |
| `index.html` (untouched) | `/` and the rest of the SPA routes | landing, `/privacidad`, `/legal`, `/login`, `/booking/*` |

New modules: `src/funnel/*.ts` — TypeScript, inside the existing `tsc -b` and `eslint` scope. The three HTML files are Vite entries (`build.rollupOptions.input`).

### Payload del webhook (existing field names stay)

`POST` to `${VITE_QUIZ_WEBHOOK_URL || '/api/quiz-submit'}` with `Content-Type: application/json` and `Idempotency-Key: <uuid v4>`. Body built by `buildQuizPayload`:

- Contact with today's names: `nombre`, `empresa` (`''` when blank), `email`, `telefono` (`formatInternationalPhone` format).
- Removed answers, sent empty (`''`): `rol`, `entorno_otro`, `disqualify_reason` and the five legacy keys inside `answers` (`entorno`, `ia_confidencial`, `normativa_brechas`, `horas_manuales`, `empleados`).
- New answers inside `answers`: `sector`, `volumen`, `tiempo`, `equipo`, `urgencia`, carrying the **option key** (`servicios`, `75-150`, `10-15`, `50_150`, `3-meses`, …).
- Metrics with today's names: `score` (integer 0-100), `nivel` (`critico` | `alto` | `medio` | `no_encaja`), `encaja` (boolean), `horas_anuales`, `dias_laborables_anuales`, `coste_oportunidad`.
- New fields: `con_fecha` (boolean) and `prioridad` (`alta` | `normal`).
- Attribution with today's names: `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid`, `landing_url`, `query_params` (raw query string, as today), `fbp`, `fbc`, `event_source_url`.
- `tags` (same field, new values): `encaja` | `no_encaja`, `nivel_<nivel>`, `sector-<key>`, `urgencia-<key>`, `sin-fecha` when `con_fecha === false`, `prioridad-alta` when `prioridad === 'alta'`, and `paid-meta` if `utm_source === 'meta'` else `origen-<utm_source || organico>`.
- `locale: 'es'`.

The template's own field names (`name`, `phone`, `company`, `sector`/`frecuencia`/`minutos_tarea`/`tamano`/`urgencia` as text, `coste_anual`, `coste_hora`, `descartado`, `source`) are **not** added: the existing names win. See Open questions.

The payload must stay acceptable to `parseQuizSubmit` (`api/_lib/quiz/parseQuizSubmit.ts`) with no server change. No-encaja: `POST` to `${VITE_QUIZ_NOENCAJA_WEBHOOK_URL || '/api/quiz-noencaja'}` with `Idempotency-Key` and a body `parseNoEncajaSubmit` accepts: `nombre`, `email`, `mensaje` (non-empty), `disqualify_reason: ''`, `score`, `entorno_otro: ''`, `answers` (the ten keys), `utm_source`, `utm_campaign`, `event_source_url`.

### Puntuación y constantes

`PESOS = { sector: 10, volumen: 25, tiempo: 25, equipo: 30, urgencia: 10 }`; `CORTE_ENCAJA = 40` (unchanged); `TARIFA_HORA = 50` (today's `HOURLY_OPPORTUNITY_EUR`); `SEMANAS_ANIO = 48`; `HORAS_JORNADA = 8`; `COSTE_MINIMO = 5000` (new, from the template); `SINGLE_RED_FLAG_CAP = 38`; `MULTI_RED_FLAG_CAP = 20`; `ESPERA_INFORME_MS = 4500`; `ESPERA_CALENDARIO_MS = 12000`.

`score = round(Σ score_i × peso_i / Σ pesos)`; one `red` flag → `min(score, 38)`; two or more → `min(score, 20)`; `horasAnio = round(semana × minutos / 60 × 48)`; `coste = horasAnio × 50`; if `coste < 5000` → `min(score, 38)`; `encaja = score >= 40`; `nivel`: ≥80 `critico`, ≥60 `alto`, ≥40 `medio`, otherwise `no_encaja`; `dias_laborables_anuales = round(horasAnio / 8)`; `prioridad` is `alta` when `encaja && con_fecha && volumen.alto && equipo.alto`.

### Marca, activos y dependencias externas

- Reuse the brand tokens from `src/index.css` (accent `#0f3d5e`, ink `#0f172a`, surface `#f8fafc`, border `#e2e8f0`, `Geist, system-ui`); no Google Fonts and no `intl-tel-input` from a CDN (see `15-design.md`).
- Only three external origins across the pages: `connect.facebook.net` (pixel, after consent), `app.cal.com` (Cal.com embed) and `app.cal.com/embed/embed.js`.
- Reuse, do not duplicate: `src/domain/quizTracking.ts`, `quizAttributionStore.ts`, `quizMetaEvents.ts`, `cookieConsent.ts`, `metaPixelLoader.ts`, `idempotencyKey.ts`, `webhookRequest.ts`, `quizValidation.ts`.

### Privacidad, seguridad y calidad

No page fires `CompleteRegistration`, `Lead` or `Schedule` (the outbox worker owns them). No `console.log` outside local mode (`localhost`/`127.0.0.1`). No secrets, tokens or PII in logs. Cyclomatic complexity ≤ 6 per function; `npm run lint`, `npm run test`, `npm run build` and `npm run format:check` green. Tests make no live network calls.

## Task 1 — Inventario del embudo actual y copia en `anteriores/`

Scope: `docs/migracion-quiz/01-inventario-actual.md` (new), `anteriores/` (copy), `.vercelignore` (new, repo root).

Acceptance criteria:

- `docs/migracion-quiz/01-inventario-actual.md` documents, each with a `path:line` reference that exists on the base branch: the 5 questions and `rol` with options, weights, flags and disqualifier; the form fields and when the phone is required; the pixel id, the events pages fire and the consent that gates them; both webhook URLs and the `Idempotency-Key` header; the full field list of both payloads; the Cal.com link and its prefill parameters; the keys `diag_result`, `diag_attrib` and `rexi_cookie_consent`; the scoring constants (40, 50, 48, 8, 38, 20).
- `anteriores/` holds byte-identical copies of `src/pages/Quiz.tsx`, `Quiz.css`, `QuizHeader.css`, `QuizForm.css`, `Resultado.tsx`, `Resultado.css`, `ResultadoEmbed.css`, `ResultViews.tsx`, `useQuizFlow.ts`, `quizFlowState.ts`, `quizSubmission.ts`, `usePendingIdempotencyKey.ts`; `src/components/quiz/**`; `src/domain/quiz*.ts` and `src/domain/metaPixelLoader.ts`; `src/i18n/quizCopy.ts`, `quizQuestionsEn.ts`, `resultCopy.ts`, `resultNotQualifiedCopy.ts` — each under the same relative path inside `anteriores/`.
- `.vercelignore` exists at the repo root and excludes `anteriores/`.
- Nothing imports from `anteriores/` (`src/`, `api/`, the HTML entries, `vite.config.ts`), and `npm run build` emits no file coming from `anteriores/` into `dist/`.

Scenarios: `20-acceptance/AC-035-01-inventory-backup.md`

## Task 2 — Runtime compartido del embudo (atribución, consentimiento, píxel, eventos)

Scope: `src/funnel/config.ts`, `src/funnel/pixel.ts`, `src/funnel/events.ts`, `src/funnel/consentBanner.ts`.

Acceptance criteria:

- `src/funnel/config.ts` exports `WEBHOOK_URL` (`VITE_QUIZ_WEBHOOK_URL` or `/api/quiz-submit`), `WEBHOOK_URL_NOENCAJA` (`VITE_QUIZ_NOENCAJA_WEBHOOK_URL` or `/api/quiz-noencaja`), `CALENDAR_EMBED_URL` (`VITE_CALENDAR_EMBED_URL` or `https://cal.com/daniel-bueno-pacheco/30min`), `isLocalHost(hostname)` (true only for `localhost` and `127.0.0.1`) and the constants of §Puntuación.
- Attribution is captured on every page load with `captureAttribution()` from `src/domain/quizTracking.ts` under the `diag_attrib` key and the same 8-field shape as today (`query_params` is the raw query string); a visit without parameters keeps the previous `landing_url` and `query_params`.
- `getMetaIds()` reuses `readMetaCookies` from `src/domain/quizMetaEvents.ts`: `fbp` from the `_fbp` cookie, `fbc` from the `_fbc` cookie or synthesised as `fb.1.<timestamp>.<fbclid>`, and `fbclid` from the URL, from `diag_attrib` or derived from `_fbc`.
- `bootPixel()` injects no `connect.facebook.net` script and calls no `fbq` without consent (`hasMarketingConsent()` from `src/domain/cookieConsent.ts`); with consent it delegates to `loadMetaPixel()` (id `997407506556234`) and fires `PageView` once; under `isLocalHost` it installs a stub `fbq` that pushes into `window.__eventos` and never loads the network script.
- `evento(nombre, params, estandar)` fires each name at most once per page load, uses `fbq('track', …)` for standard events and `fbq('trackCustom', …)` otherwise, and does nothing when no `fbq` exists.
- `src/funnel/**`, `quiz.html`, `resultado.html` and `gracias.html` contain none of the strings `CompleteRegistration`, `Lead` or `Schedule` as pixel events.
- `mountConsentBanner()` shows a notice with accept and reject actions when `rexi_cookie_consent` has no value; both write the decision via `saveCookieConsent`, dispatch `rexi-consent-change` and, on accept, call `bootPixel()`; with a stored decision nothing is shown; the markup is accessible (`role="dialog"`, named buttons, visible focus).
- None of the three HTML pages loads Google Fonts or `intl-tel-input`; their scripts are modules importing `src/funnel/*` with no attribution, pixel or consent logic duplicated inline.

Scenarios: `20-acceptance/AC-035-02-funnel-runtime.md`

## Task 3 — Preguntas, puntuación y payload del quiz (`src/funnel/quiz*`)

Scope: `src/funnel/quizQuestions.ts`, `src/funnel/quizScoring.ts`, `src/funnel/quizPayload.ts`.

Acceptance criteria:

- `QUIZ_QUESTIONS` has exactly five questions in this order with these option keys (the human gate approves the copy by editing this file):

  | # | id | Question | Options (key · score · flags) |
  |---|---|---|---|
  | 1 | `sector` | ¿A qué se dedica tu empresa? | `servicios` 100 · `industria` 90 · `comercio` 100 · `otra` 60 orange · `sin-empresa` 0 red **salida** |
  | 2 | `volumen` | ¿Cuántas veces a la semana repetís esa tarea manual? | `mas-150` 100 (semana 180, alto) · `75-150` 90 (110, alto) · `30-75` 70 (50) · `menos-30` 30 orange (20) |
  | 3 | `tiempo` | ¿Cuánto tiempo se os va cada vez? | `mas-15` 100 (18 min) · `10-15` 90 (12) · `5-10` 65 (7) · `menos-5` 25 orange (3) |
  | 4 | `equipo` | ¿Cuántas personas trabajan actualmente en tu empresa? | `mas_150` 100 (alto) · `50_150` 100 (alto) · `20_50` 95 · `menos_20` 25 orange |
  | 5 | `urgencia` | ¿Cuándo os vendría bien empezar a recuperar ese tiempo? | `cuanto-antes` 100 (conFecha) · `3-meses` 90 (conFecha) · `este-ano` 60 (conFecha) · `mirando` 30 orange (sin fecha) |

- `calcular(answers)` implements §Puntuación (weighted mean rounded, red-flag caps, `COSTE_MINIMO` floor, `encaja`, `nivel`, `horasAnio`, `diasLaborables`, `coste`, `conFecha`, `prioridad`, `redFlags`, `orangeFlags`) with no side effects and no DOM; `applyScoreCaps(rawScore, redFlags)` and `isQualified(score)` are exported pure helpers.
- Boundaries: `isQualified(40)` is true, `isQualified(39)` is false; `applyScoreCaps(95, 0) = 95`, `(95, 1) = 38`, `(95, 2) = 20`; an annual cost of 2400 caps the score at 38; a cost of 6000 applies no cap.
- `buildQuizPayload(...)` returns exactly the keys of §Payload (the five legacy `answers` keys as `''`, `rol: ''`, `entorno_otro: ''`, `disqualify_reason: ''`), with no template-only key outside that contract, and `parseQuizSubmit(payload)` returns a non-null object with the expected `nombre`, `email`, `score`, `encaja`, `answers` and `tags`.
- `buildNoEncajaPayload(...)` returns `nombre`, `email`, `mensaje`, `disqualify_reason: ''`, `score`, `entorno_otro: ''`, `answers` (ten keys), `utm_source`, `utm_campaign`, `event_source_url`, and `parseNoEncajaSubmit(payload)` returns non-null when `mensaje` is non-empty and `null` when it is empty.
- `tags` follows §Payload and never starts with `entorno_` or `empleados_`.

Scenarios: `20-acceptance/AC-035-03-quiz-core.md`

## Task 4 — Página `quiz.html`

Scope: `quiz.html`, `src/funnel/quizPage.ts`, funnel styles.

Acceptance criteria:

- The page heading uses today's copy starting with «Descubre» (Descubre cuánto dinero estáis perdiendo por fugas de datos y procesos manuales) and keeps the current eyebrow and subtitle from `QUIZ_COPY.es`.
- One question per screen with a «n de 5» progress bar and a back button from question 2 on; answering advances, a question cannot be skipped, and a double tap neither advances twice nor skips one.
- Choosing the last option of question 1 (`sin-empresa`) shows the exit screen: the form stays hidden, no `diag_result` is stored, no webhook is sent and the pixel records `QuizDescartado`; «volver» returns to question 1 with the answer cleared.
- The form is a single screen with `nombre`, `email`, `WhatsApp` (required) and `empresa` (optional), with no `rol` field; an empty name, malformed email or phone with fewer than 6 digits shows the field error and sends nothing; valid values produce `telefono` with the chosen prefix (`PHONE_PREFIXES`, default `+34`) in `formatInternationalPhone` format.
- On submit it stores `diag_result` with `{name, email, phone, company, score, encaja, conFecha, costeTotal, horasAnio, hasDisqualifier, redFlags, orangeFlags, fbp, fbc, fbclid, answers[]}`, generates a UUID v4 with `createIdempotencyKey()` and sends a single `POST` to the quiz webhook with `Idempotency-Key`, `Content-Type: application/json` and the `buildQuizPayload` body; a double click produces one `POST`.
- The send does not block navigation: a webhook failure still leads to `/resultado`, as today.
- After sending it shows «Preparando tu informe» with the three steps and navigates to `/resultado` exactly when `ESPERA_INFORME_MS` (4500 ms) elapses.
- Events: `InitiateCheckout` on the first answer, `QuizPregunta1`..`QuizPregunta5` on each answer, `QuizFormularioVisto` when the form appears, `QuizFormularioEnviado` on submit; none repeats within a visit.
- Under `isLocalHost` no network request happens (no webhook, no Meta): `window.__payload` holds the payload and the console prints it; the local payload is identical to the production one.

Scenarios: `20-acceptance/AC-035-04-quiz-page.md`

## Task 5 — Página `resultado.html`

Scope: `resultado.html`, `src/funnel/resultadoPage.ts`, `src/funnel/resultadoCopy.ts`.

Acceptance criteria:

- Without a valid `diag_result` or without `email` the page redirects to `/quiz`, shows no content and fires no event.
- With `encaja: true`: an agenda screen with a first-name greeting, the visitor's figure (`horasAnio` and `costeTotal`) when present, the persona card (`PERSONA` with name `Daniel Bueno`, role `Fundador e Ingeniero de Software · RexiAI`, duration `30 min`, format `Videollamada`; no photo → initials `DB`) and the Cal.com embed for `CALENDAR_EMBED_URL` prefilled with `name`, `email` and `attendeePhoneNumber`; no video, no long report, no prices.
- Events with `encaja`: `VeAgenda` always; `VeCalendario` with `{content_name: 'Diagnostico', value: costeTotal, currency: 'EUR'}` when `conFecha`; `ResultadoSinFecha` when not.
- Plan B: if the calendar does not load (`linkFailed`) or `ESPERA_CALENDARIO_MS` (12000 ms) passes without `linkReady`, a notice with a button opens `https://cal.com/<link>` with the data prefilled and fires `AgendaPlanB` once.
- On booking (`bookingSuccessfulV2`): stores `diag_cita` with `{inicio}`, fires `AgendaReservada` once and navigates to `/gracias` 600 ms later.
- With `encaja: false`: a «no compensa» screen with no calendar and no `VeCalendario`, with `VeAgenda` and `ResultadoNoEncaja`, a textarea and a button that sends `buildNoEncajaPayload` to `/api/quiz-noencaja` (`WEBHOOK_URL_NOENCAJA`) with `Idempotency-Key`; an empty message sends nothing; on success the confirmation shows and the form does not resend.
- Under `isLocalHost` no network request happens; `window.__payload` holds the no-encaja body when applicable and the console prints it.

Scenarios: `20-acceptance/AC-035-05-resultado-page.md`

## Task 6 — Página `gracias.html`

Scope: `gracias.html`, `src/funnel/graciasPage.ts`.

Acceptance criteria:

- The page only asks the visitor to reply on WhatsApp to secure the call (banner + copy), with no video, no form and no `fetch` on any path.
- With `diag_result.name` it shows «Gracias por agendar, <first name>»; without a name it keeps «Gracias por agendar».
- With `diag_cita.inicio` in the future it shows the appointment formatted in `es-ES` (weekday, day, month, hour and minutes); with a missing, invalid or past date the block stays hidden.
- It fires `VeGracias` once on load and respects the consent-gated pixel and local mode (`window.__eventos`).

Scenarios: `20-acceptance/AC-035-06-gracias-page.md`

## Task 7 — Rutas, build y retirada del embudo React

Scope: `vite.config.ts`, `vercel.json`, `src/App.tsx`, `src/funnel/routes.ts`, `README.md`.

Acceptance criteria:

- `vercel.json` declares `"cleanUrls": true` and `"trailingSlash": false`, keeps the current headers and `/api/*` rewrites, declares no `crons`, and redirects `/result` to `/resultado` (`permanent: false`).
- `vite.config.ts` adds `build.rollupOptions.input` with `index: 'index.html'`, `quiz: 'quiz.html'`, `resultado: 'resultado.html'` and `gracias: 'gracias.html'`; `npm run build` emits `dist/index.html`, `dist/quiz.html`, `dist/resultado.html` and `dist/gracias.html`.
- `src/funnel/routes.ts` exports `resolveFunnelRoute(pathname)` mapping `/quiz` and `/quiz/` → `/quiz.html`, `/resultado`, `/resultado/`, `/result`, `/result/` → `/resultado.html`, `/gracias` and `/gracias/` → `/gracias.html`, and `null` for everything else; a dev/preview middleware in `vite.config.ts` uses it so local paths match production.
- `src/App.tsx` no longer imports or renders `Quiz` or `Resultado`; `/quiz` and `/resultado` reaching the SPA fall through to the landing; `/`, `/privacidad`, `/legal`, `/login`, `/booking/success` and `/booking/cancel` behave as before; `src/pages/routing.ts` keeps its exported helpers.
- Test `AC-030-23` in `src/__tests__/AC-030-05-routing-ctas.test.ts` is updated (authorised by this spec's human gate) to assert the SPA no longer renders the retired funnel at `/quiz` or `/resultado`; the rest of the file is unchanged.
- `README.md` updates the route table (`/quiz`, `/resultado`, `/gracias`), states that `anteriores/` is not published and documents how to view the pages locally.
- Landing call-to-action links keep pointing at `/quiz`.

Scenarios: `20-acceptance/AC-035-07-routing-deploy.md`

## Task 8 — Prueba local de las cuatro ramas y lista de traspaso (Cal.com y Make)

Scope: `README.md` (local walkthrough section), `docs/migracion-quiz/02-cal-com-y-make.md` (new), `30-report.md` (evidence section written by the Builder).

Acceptance criteria:

- `README.md` describes the local walkthrough: `npm run dev` with `http://localhost:5173/quiz`, `/resultado` and `/gracias`, the simulated webhook in local mode, and the 375×548 and 1280 px checks.
- `30-report.md` has a `## Walkthrough: cuatro ramas` section with, for each branch (encaja, encaja sin fecha, no encaja, sale por el filtro B2B): the ordered pixel events and, for the three first ones, the exact `window.__payload` JSON; plus a table comparing old and new payload keys (kept, emptied, new).
- That section records the 375×548 check (question and all its options visible without vertical scrolling, no illustration) and the 1280 px check (illustration visible) for the four branches.
- `docs/migracion-quiz/02-cal-com-y-make.md` lists in imperative form what the owner must touch: in Cal.com the event duration equal to `PERSONA.duracion`, required fields only name and email, no «requires confirmation», post-booking redirect to `https://www.rexi-ai.com/gracias`, booking-created webhook pointing to `/api/cal-webhook` with `CAL_WEBHOOK_SECRET`; in Make the explicit statement that this repo no longer calls Make (spec 034: `/api/quiz-submit` enqueues the outbox and the worker sends `CompleteRegistration`, `Lead` and `Schedule` through the Conversions API), so no change is needed there, and what to review if any scenario is still running.
- The spec publishes and deploys nothing: the PR stays draft until the owner authorises it.

Scenarios: `20-acceptance/AC-035-08-walkthrough-handoff.md`

## Open questions (human gate)

1. **`[QUIÉN]`** — the Q1 B2B exit option is «No tengo empresa» (`sin-empresa`). Confirm the exact wording for RexiAI.
2. **`[ENLACE]`** — the Cal.com link defaults to the already-configured event `https://cal.com/daniel-bueno-pacheco/30min` (override `VITE_CALENDAR_EMBED_URL`). Confirm it is the event the visitor should see.
3. **`[ARCHIVO]`** — the photo stays empty (initials `DB`): the repo has no founder photo (AC-020-18). Adding one is the owner's call.
4. **The five questions** — the copy, options, bands and scores in Task 3 are the proposal; the human gate approves or corrects them before implementation (the brief's «enséñame las 5 antes de seguir»).
5. **Pixel consent** — the new pages keep the current consent (`rexi_cookie_consent`) and show the notice instead of loading the pixel unconditionally as the template does. Confirm.
6. **Language** — the new funnel is Spanish only; the English quiz and result copy retires with the React funnel. Confirm.
7. **Make** — the brief comes from the template, which sends `Lead` and `Schedule` from Make; this repo no longer calls Make (spec 034). Confirm no Make scenario still reads the quiz data.
8. **Video** — `VITE_VSL_EMBED_URL` stops being used on `/resultado` («solo la agenda»). Confirm the video is retired.
9. **Operator email** — `api/_lib/quiz/quizEmailBody.ts` prints the legacy answers, which now arrive empty. Proposal: leave it as is in this spec and extend it to the new questions in a follow-up spec.
10. **Retired React code** — the old funnel components and domain stay in `src/` (unrouted and unused; the backup copy lives in `anteriores/`). Proposal: delete them and clean up their tests in a follow-up spec.
