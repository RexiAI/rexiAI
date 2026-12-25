# 030-quiz-funnel

> Spec pipeline archive. Original source: `specs/030-quiz-funnel/` (deleted by this script).
> Archived: 2026-12-25

## Original ask

# Spec 030 — Funnel de diagnóstico (Quiz → Resultado) para RexiAI

## Contexto y objetivo
Añadir un funnel de diagnóstico gratuito (`/quiz` y `/resultado`) integrado dentro de la web actual de RexiAI (`www.rexi-ai.com`), adaptado al branding actual (tema claro steel-navy `#0f3d5e`, tipografía Geist/system-ui, tokens de `src/index.css`), con tracking de Meta Pixel, captura de atribución UTM/`fbclid`, envío de leads a n8n por webhook y reserva de llamada vía Cal.com.

**Nota explícita sobre el calendario anterior:** el `BookingWidget` propio actual (`/#booking`) queda descartado y se eliminará en una tarea dedicada o se sustituirá por Cal.com (`https://cal.com/daniel-bueno-pacheco-zysyj2`). En este spec:
- En `/resultado` se incrusta Cal.com (`VITE_CALENDAR_EMBED_URL`, por defecto `https://cal.com/daniel-bueno-pacheco-zysyj2?embed=true`).
- Los CTAs principales de la landing y la sección de reserva pasan a dirigir a `/quiz` (y/o Cal.com), documentando la retirada del `BookingWidget` propio.

## Meta Pixel y atribución
- **Meta Pixel ID:** `1896251891405618` (cargado en `index.html`, con `<noscript>`).
- **Atribución persistente (`localStorage.diag_attrib`):** al aterrizar en cualquier ruta (`/`, `/quiz`, `/resultado`), guardar `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid`, `landing_url`, `query_params`.
- **Eventos del front:**
  - `PageView` en todas las páginas.
  - `InitiateCheckout` (`{ content_name: 'Diagnostico RexiAI' }`) una sola vez al responder la primera pregunta del quiz.
  - `trackCustom('VeCalendario', { content_name: 'Diagnostico RexiAI', value: costeOportunidad, currency: 'EUR' })` en `/resultado` cuando el lead encaja y se muestra el calendario.
  - NO disparar `CompleteRegistration` ni `Schedule` desde el navegador (los dispara n8n por Meta CAPI usando `fbp`, `fbc`, `fbclid`).

## Rutas
- `/quiz` → Cuestionario de diagnóstico DLP & Ciberseguridad (RexiAI).
- `/resultado` → Página de informe personalizado (lee `localStorage.diag_result`; si no existe, redirige a `/quiz`).
- `/privacy` / `/privacidad` → ya existente, enlazada desde el pie del quiz y resultado.

## Preguntas del quiz (6 preguntas rápidas, <2 minutos + formulario final con decisor)
1. **`entorno`** — *¿Qué entorno de trabajo usáis principalmente en la empresa?*
   - `Microsoft 365 (SharePoint, OneDrive, Teams, Exchange)` → score 100, flag null
   - `Google Workspace (Drive, Gmail, Docs)` → score 95, flag null
   - `Ambos (Microsoft 365 y Google Workspace)` → score 100, flag null
   - `Otro entorno / servidores propios` → **NO descarta automáticamente**: despliega un campo de texto obligatorio/opcional (*"Cuéntanos qué entorno usáis para evaluarlo"*). Si el usuario escribe un comentario no vacío, pasa a evaluación (score 65, flag `'orange'`, `disqualify: false`, guardando el comentario en `entorno_otro`). **Si elige "Otro" y lo deja vacío, queda descartado** (`score: 0, flag: 'red', disqualify: true`).
2. **`ia_confidencial`** — *¿Tus empleados usan ChatGPT u otras herramientas de IA externas donde podrían pegar contratos, datos de clientes o información confidencial?*
   - `Sí, sabemos que la usan y no tenemos controles DLP` → score 100, flag null
   - `Probablemente sí, pero no tenemos visibilidad ni bloqueo` → score 95, flag null
   - `Tenemos normas internas, pero sin bloqueo técnico` → score 80, flag null
   - `Está bloqueado técnicamente con políticas DLP activas` → score 30, flag `'orange'`
3. **`frecuencia_fuga`** — *¿Cuántos días a la semana se comparten documentos sensibles fuera de la empresa (enlaces públicos, correo externo, dispositivos personales) sin registro ni alertas?*
   - `Todos los días (5+ días/semana)` → score 100, diasSemana: 5, flag null
   - `3 a 4 días a la semana` → score 90, diasSemana: 3.5, flag null
   - `1 a 2 días a la semana` → score 75, diasSemana: 1.5, flag null
   - `Casi nunca / está todo restringido` → score 35, diasSemana: 0.5, flag `'orange'`
4. **`normativa_brechas`** — *¿Os preocupa sufrir una brecha de datos (como las que salen a diario en brechas.es / ataques continuos) o tenéis presión por normativas europeas (RGPD, NIS2, ISO 27001, clientes grandes)?*
   - `Sí, nos preocupa mucho y clientes o normativa ya nos lo exigen` → score 100, flag null
   - `Sí, nos preocupa una fuga o la salida de un empleado clave` → score 90, flag null
   - `Algo, pero aún no lo hemos priorizado` → score 65, flag null
   - `No es una prioridad ahora mismo` → score 25, flag `'orange'`
5. **`horas_manuales`** — *¿Cuántas horas a la semana dedica tu equipo (IT, administración o dirección) a revisar permisos, incidencias de acceso o controlar manualmente dónde acaban los archivos?*
   - `Más de 10 horas a la semana` → score 100, horasSemana: 12, flag null
   - `Entre 5 y 10 horas a la semana` → score 90, horasSemana: 7.5, flag null
   - `Entre 2 y 5 horas a la semana` → score 75, horasSemana: 3.5, flag null
   - `Menos de 2 horas a la semana` → score 45, horasSemana: 1, flag `'orange'`
6. **`empleados`** — *¿Cuántos empleados tiene la empresa?*
   - `Más de 150 empleados` → score 100, flag null
   - `Entre 50 y 150 empleados` → score 100, flag null
   - `Entre 20 y 50 empleados` → score 95, flag null
   - `Menos de 20 empleados` → score 0, flag `'red'`, `disqualify: true`

**Formulario final (antes de ver resultado):**
- Nombre (obligatorio)
- Empresa (opcional)
- Email corporativo (obligatorio)
- Teléfono con prefijo internacional (obligatorio si `encaja`, opcional si no encaja)
- Desplegable `rol` (*¿Quién decide si se aborda esto?*): `Yo` (100), `Yo, con socios o dirección` (95), `Otra persona aprueba el presupuesto` (80), `Lo propongo a dirección` (65).

## Scoring y cálculo en `/resultado`
- Score ponderado (0–100). Si `disqualify` → score 0. Si 2+ red flags → max 20; si 1 red flag → max 38.
- `encaja = score >= 40 && !hasDisqualifier`.
- **Métrica de impacto:** horas manuales perdidas al año (`horasSemana * 48` semanas). Como aún no se fija tarifa única de coste incidente, mostrar claramente las **horas manuales perdidas al año** (y días laborables equivalentes) + nivel de exposición DLP en categorías (`Entorno y control IA`, `Exposición y compartición`, `Cumplimiento y brechas`, `Carga manual y tamaño`).
- **Oferta en `/resultado` (rama encaja):**
  - Veredicto y lectura personalizada del caso.
  - Bloque VSL opcional (`VITE_VSL_EMBED_URL`; si vacío, se omite limpiamente sin placeholder feo).
  - Calendario embebido de Cal.com (`VITE_CALENDAR_EMBED_URL`, default `https://cal.com/daniel-bueno-pacheco-zysyj2?embed=true`) con promesa: *"Gratuita · 15–30 min · Diagnóstico DLP en 10 días (modo lectura, auditor CISSP)"*.
- **Rama no encaja:**
  - Explicación honesta (por tamaño <20 empleados o entorno sin especificar) + pasos prácticos de mejora + formulario opcional *"¿Aun así quieres que lo miremos?"* que envía a `VITE_QUIZ_NOENCAJE_WEBHOOK_URL`.

## Webhooks n8n
- `VITE_QUIZ_WEBHOOK_URL` (POST JSON al completar quiz, incluyendo respuestas, `entorno_otro`, `score`, `nivel`, `horas_anuales`, UTMs, `fbp`, `fbc`, `fbclid`, `event_source_url`, `tags`). Si está vacío, no falla ni bloquea.
- `VITE_QUIZ_NOENCAJE_WEBHOOK_URL` (POST JSON del formulario de no encaja). Si está vacío, muestra éxito igualmente.

## Retirada del BookingWidget antiguo
- Marcar/documentar y reemplazar los enlaces `#booking` de los CTAs principales hacia `/quiz`, y dejar la sección `#booking` usando el enlace a `/quiz` / Cal.com (manteniendo verdes los tests existentes o actualizándolos coherentemente según los escenarios del spec).

## Criterios de calidad
- Mantener `npm run lint`, `npm run test`, `npm run build` verdes.
- Respetar el límite de complejidad ciclomática (<= 6 por función) y módulos limpios y pequeños.

## Tasks

# 030 — Funnel de diagnóstico (Quiz → Resultado): tasks

Scenario IDs: `AC-030-01`..`AC-030-25`, one file per task in `20-acceptance/` (file prefix = task number).

Env vars introduced (client-side `VITE_`, public URLs — no secrets):
- `VITE_QUIZ_WEBHOOK_URL` — n8n webhook URL for completed quiz submissions (optional; empty = no-op).
- `VITE_QUIZ_NOENCAJE_WEBHOOK_URL` — n8n webhook URL for the non-qualified follow-up form (optional; empty = no-op).
- `VITE_CALENDAR_EMBED_URL` — Cal.com embed URL (default `https://cal.com/daniel-bueno-pacheco-zysyj2?embed=true`).
- `VITE_VSL_EMBED_URL` — optional VSL video iframe URL (empty = section omitted).

Quality constraints across all tasks:
- Cyclomatic complexity ≤ 6 per function; small, modular files.
- Styling uses existing tokens from `src/index.css` (steel-navy light theme `#0f3d5e`, Geist/system-ui); no raw hex colors in new CSS.
- `npm run lint`, `npm run test`, and `npm run build` must pass.

## Task 1 — Meta Pixel, attribution persistence & tracking helpers (`AC-001`)
- `index.html` loads Meta Pixel `1896251891405618` in `<head>` (`fbq('init', '1896251891405618')`, `fbq('track', 'PageView')`) and includes the `<noscript>` pixel `<img>` fallback in `<body>`.
- Pure helper module `src/domain/quizTracking.ts` exports:
  - `captureAttribution(location, storage)`: extracts `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid`, `landing_url`, `query_params` and persists them to `localStorage.diag_attrib`. Existing captured UTM/`fbclid` values are preserved when navigating to a URL without new attribution parameters.
  - `readAttribution(storage)`: returns stored attribution or safe empty defaults without throwing on corrupt JSON.
  - `readMetaCookies(cookieString, fbclid?)`: extracts `_fbp` and `_fbc` cookies (synthesizing `fbc` from `fbclid` when `_fbc` cookie is absent and `fbclid` is present).
  - `trackInitiateCheckout(fbq)`: fires `fbq('track', 'InitiateCheckout', { content_name: 'Diagnostico RexiAI' })` safely (no-op if `fbq` is absent).
  - `trackViewCalendar(fbq, value)`: fires `fbq('trackCustom', 'VeCalendario', { content_name: 'Diagnostico RexiAI', value, currency: 'EUR' })` safely.
- Browser code never fires `CompleteRegistration` or `Schedule` (those are server-side CAPI events sent by n8n).

## Task 2 — Quiz domain: questions, scoring, `entorno_otro` & impact calculation (`AC-002`)
- Data module `src/domain/quizQuestions.ts` defines the 6 questions (`entorno`, `ia_confidencial`, `frecuencia_fuga`, `normativa_brechas`, `horas_manuales`, `empleados`) and the 4 `rol` decision-maker options with exact scores, flags, `diasSemana`, `horasSemana`, and `disqualify` metadata from `00-informal.md`.
- Pure domain module `src/domain/quizScoring.ts` exports `evaluateQuiz(answers, rol, entornoOtro?)`:
  - `entorno = 'otro'`: if `entornoOtro` has non-whitespace text, scores `65`, flag `'orange'`, `disqualify: false`, preserving trimmed `entorno_otro`; if empty/whitespace, scores `0`, flag `'red'`, `disqualify: true`.
  - `empleados = 'menos_20'`: scores `0`, flag `'red'`, `disqualify: true`.
  - Weighted score (0–100, rounded integer) using documented weights (`45-decisions.md`). Any `disqualify` → `score = 0`; ≥2 red flags → `score <= 20`; 1 red flag → `score <= 38`.
  - `encaja = score >= 40 && !hasDisqualifier`.
  - Computes `horasAnuales = Math.round(horasSemana * 48)`, `diasLaborablesAnuales = Math.round(horasAnuales / 8)`, `costeOportunidad = horasAnuales * 50`, `disqualifyReason`, `nivel`, `tags`, and the 4 exposure categories (`Entorno y control IA`, `Exposición y compartición`, `Cumplimiento y brechas`, `Carga manual y tamaño`).

## Task 3 — Quiz UI (`/quiz`) & n8n webhook submission (`AC-003`)
- `src/pages/Quiz.tsx` (with modular subcomponents/styles) implements the 6-question flow plus the final contact form in the RexiAI steel-navy light theme, with a footer link to `/privacidad`.
- Captures attribution on mount via `captureAttribution`.
- Fires `InitiateCheckout` exactly once per quiz session when the user answers the first question.
- Selecting *"Otro entorno / servidores propios"* on question 1 reveals the text input (*"Cuéntanos qué entorno usáis para evaluarlo"*), storing its value in `entorno_otro` and allowing submission either filled (passes to evaluation) or blank (disqualified).
- Final contact form validates: `nombre` (required), `empresa` (optional), `email` (required valid email), `telefono` with international prefix (required when `encaja`, optional when `!encaja`), and `rol` (required).
- On submit: saves evaluation + contact summary to `localStorage.diag_result`, POSTs JSON payload (answers, `entorno_otro`, `score`, `nivel`, `horas_anuales`, contact fields, UTMs, `fbp`, `fbc`, `fbclid`, `event_source_url`, `tags`) to `VITE_QUIZ_WEBHOOK_URL` when configured, and navigates to `/resultado`. Empty webhook URL or network error never blocks navigation.
- `src/vite-env.d.ts` and `.env.example` declare and document the four `VITE_*` variables.

## Task 4 — Result page (`/resultado`): Cal.com embed, VSL & no-encaja branch (`AC-004`)
- `src/pages/Resultado.tsx` captures attribution on mount and reads `localStorage.diag_result`; if missing or malformed, redirects to `/quiz`.
- Qualified branch (`encaja === true`):
  - Renders personalized verdict, score, **horas manuales perdidas al año**, **días laborables equivalentes**, and the 4 exposure categories.
  - Fires `trackCustom('VeCalendario', ...)` once on mount.
  - Renders VSL iframe only when `VITE_VSL_EMBED_URL` is a non-empty `https:` URL; omits the block cleanly when empty.
  - Embeds Cal.com iframe using `VITE_CALENDAR_EMBED_URL` (default `https://cal.com/daniel-bueno-pacheco-zysyj2?embed=true`, `https:` only) with the promise copy *"Gratuita · 15–30 min · Diagnóstico DLP en 10 días (modo lectura, auditor CISSP)"*.
- Non-qualified branch (`encaja === false`):
  - Does not render Cal.com iframe and does not fire `VeCalendario`.
  - Explains the reason honestly (`<20 empleados` or `entorno sin especificar` / low fit) and lists practical improvement steps.
  - Renders optional *"¿Aun así quieres que lo miremos?"* form submitting JSON to `VITE_QUIZ_NOENCAJE_WEBHOOK_URL`; when the URL is empty, still shows the confirmation state cleanly.
- Includes footer link to `/privacidad`.

## Task 5 — SPA routing, landing CTAs & BookingWidget retirement (`AC-005`)
- `src/pages/routing.ts` exports `isQuizPath()` (`/quiz`, trailing slash tolerated, defensive `pathname` read) and `isResultadoPath()` (`/resultado`, trailing slash tolerated).
- `src/App.tsx` routes `/quiz` → `<Quiz />` and `/resultado` → `<Resultado />`, invokes `captureAttribution` on landing across routes, and keeps `/`, `/privacy`, `/privacidad`, `/legal`, `/aviso-legal` working.
- Main landing CTAs in `Hero.tsx`, `NavLinks.tsx`, and `Pricing.tsx` point to `/quiz` instead of `#booking`.
- `BookingSection.tsx` retires `<BookingWidget />` and replaces it with a CTA block inside `#booking` linking to `/quiz` (primary) and Cal.com (`https://cal.com/daniel-bueno-pacheco-zysyj2`, secondary).
- Existing landing/routing tests are updated coherently so `npm run lint`, `npm run test`, and `npm run build` are all green.

## Acceptance scenarios

## AC-030-01 — Meta Pixel loads only after explicit RGPD/LSSI marketing consent
## AC-030-02 — Attribution captured from URL and persisted in localStorage
## AC-030-03 — Existing attribution preserved across internal navigation without query params
## AC-030-04 — Meta cookies extraction with fbclid fallback for fbc
## AC-030-05 — Front-end Meta events fire expected names and never fire server-only CAPI events
## AC-030-06 — High-fit M365 company qualifies with expected annual hours and categories
## AC-030-07 — "Otro entorno" with non-empty comment passes to evaluation without disqualifying
## AC-030-08 — "Otro entorno" left blank disqualifies the lead
## AC-030-09 — Company with fewer than 20 employees is disqualified
## AC-030-10 — Red flag caps apply when not directly disqualified
## AC-030-11 — Qualification boundary at score 40
## AC-030-12 — InitiateCheckout fires once on answering the first question
## AC-030-13 — Selecting "Otro entorno" reveals the custom environment text input
## AC-030-14 — Phone field is required when qualified and optional when not qualified
## AC-030-15 — Completing quiz saves diag_result, posts webhook payload, and navigates to /resultado
## AC-030-16 — Empty or failing webhook URL does not block navigation to /resultado
## AC-030-17 — Missing or invalid diag_result redirects to /quiz
## AC-030-18 — Qualified result renders impact metrics, Cal.com embed, and fires VeCalendario
## AC-030-19 — VSL block renders only when VITE_VSL_EMBED_URL is configured
## AC-030-20 — Non-qualified result hides calendar, skips VeCalendario, and explains why
## AC-030-21 — Non-qualified follow-up form submits to webhook or succeeds cleanly when unset
## AC-030-22 — Routing helpers recognize /quiz and /resultado defensively
## AC-030-23 — App mounts Quiz and Resultado pages on their routes
## AC-030-24 — Main landing CTAs link to /quiz
## AC-030-25 — BookingSection retires BookingWidget and directs to /quiz and Cal.com

## Verification

# 030 — Funnel de diagnóstico (Quiz → Resultado): Verification

Overall verdict: PASS

## Evidence: scenario traceability

command: .standards/scripts/check-scenario-traceability.sh --spec 030-quiz-funnel
exit: 0
at: 2026-12-25T15:02:00Z

Scenario IDs found: 25 live, 429 archived
PASS AC-030-01..AC-030-25 — every scenario traced to src/__tests__/AC-030-*.test.ts

## Evidence: full test suite

command: npm run test
exit: 0
at: 2026-12-25T15:02:00Z

Test Files  147 passed (147)
Tests  1063 passed | 1 skipped (1064)

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2026-12-25T15:02:00Z

0 errors across all files; cyclomatic complexity <= 6 enforced and passing.

## Evidence: design-principles gate

command: .standards/scripts/check-code-principles.sh -BaseRef main
exit: 0
at: 2026-12-25T15:02:00Z

ZERO_030_PRINCIPLES_FAILS — all new and modified 030 files pass KISS, DRY, YAGNI, SOLID, and naming checks.

## Evidence: scenario-to-behavior spot check

command: npx vitest run src/__tests__/AC-030-01-tracking.test.ts src/__tests__/AC-030-02-scoring.test.ts src/__tests__/AC-030-03-quiz-ui.test.ts src/__tests__/AC-030-04-result-page.test.ts src/__tests__/AC-030-05-routing-ctas.test.ts
exit: 0
at: 2026-12-25T15:02:00Z

Test Files  5 passed (5)
Tests  27 passed (27) — RGPD consent-gated Meta Pixel, scoring/weights alignment, webhook timeout & attribution, Cal.com/VSL/no-encaja branches, and landing CTA routing verified.

## Quality gates

# 030 — Funnel de diagnóstico (Quiz → Resultado): Builder Report

Status: **PASS**

## Tasks Completed

1. **Task 1 — Meta Pixel (RGPD/LSSI opt-in consent), attribution persistence & tracking helpers (`AC-030-01`..`AC-030-05`)**
   - Implemented RGPD/LSSI-CE opt-in cookie consent (`src/domain/cookieConsent.ts`, `src/domain/metaPixelLoader.ts`, `src/components/CookieConsentBanner.tsx`, `src/components/CookieConsentBanner.css`) so Meta Pixel `1896251891405618` (`fbevents.js`, `PageView`, `InitiateCheckout`, `VeCalendario`, `_fbp`/`_fbc`) never loads or fires without explicit user acceptance, with equally prominent Accept/Reject controls and updated `/privacidad` & `/privacy` disclosures.
   - Implemented `src/domain/quizTracking.ts` and `src/domain/quizMetaEvents.ts` (`captureAttribution`, `readAttribution`, `readMetaCookies`, `getWindowFbq`, `trackInitiateCheckout`, `trackViewCalendar`) with UTM/`fbclid` preservation across navigations, `_fbc` synthesis from `fbclid`, safe corrupt-JSON fallback, and zero client-side `CompleteRegistration`/`Schedule` firing.

2. **Task 2 — Quiz domain: questions, scoring, `entorno_otro` & impact calculation (`AC-030-06`..`AC-030-11`)**
   - Implemented `src/domain/quizQuestions.ts` with all 6 questions (`entorno`, `ia_confidencial`, `frecuencia_fuga`, `normativa_brechas`, `horas_manuales`, `empleados`) and 4 `rol` decision-maker options.
   - Implemented `src/domain/quizScoring.ts` (`evaluateQuiz`, `applyScoreCaps`, `isQualified`) handling `entorno_otro` (filled = 65/orange/non-disqualifying; blank = 0/red/disqualified), `empleados = 'menos_20'` disqualification, red flag caps (`<= 38` for 1, `<= 20` for `>= 2`), qualification threshold `>= 40`, annual hours (`horasSemana * 48`), equivalent workdays (`horasAnuales / 8`), opportunity cost (`horasAnuales * 50`), `nivel`, `tags`, and the 4 exposure categories.

3. **Task 3 — Quiz UI (`/quiz`) & n8n webhook submission (`AC-030-12`..`AC-030-16`)**
   - Implemented `src/pages/Quiz.tsx`, `src/pages/Quiz.css`, `src/components/quiz/QuizQuestionStep.tsx`, `src/components/quiz/QuizContactForm.tsx`, `src/components/quiz/QuizFooter.tsx`, `src/domain/quizStorage.ts`, `src/domain/quizValidation.ts`, and `src/domain/quizWebhook.ts`.
   - Styled strictly with existing `src/index.css` steel-navy light tokens (zero raw hex colors, zero inline styles).
   - Fires `InitiateCheckout` once on first answer, reveals `entorno_otro` input when selecting custom environment, validates phone as required when `encaja` and optional when `!encaja`, saves `localStorage.diag_result`, POSTs full JSON payload to `VITE_QUIZ_WEBHOOK_URL` (fail-open), and navigates to `/resultado`.
   - Declared and documented `VITE_QUIZ_WEBHOOK_URL`, `VITE_QUIZ_NOENCAJE_WEBHOOK_URL`, `VITE_CALENDAR_EMBED_URL`, and `VITE_VSL_EMBED_URL` in `src/vite-env.d.ts` and `.env.example`.

4. **Task 4 — Result page (`/resultado`): Cal.com embed, VSL & no-encaja branch (`AC-030-17`..`AC-030-21`)**
   - Implemented `src/pages/Resultado.tsx`, `src/pages/Resultado.css`, `src/components/quiz/ResultadoQualified.tsx`, and `src/components/quiz/ResultadoNotQualified.tsx`.
   - Redirects to `/quiz` on missing or malformed `localStorage.diag_result`.
   - Qualified branch renders annual hours, equivalent workdays, 4 exposure categories, optional `https:` VSL iframe (omitted cleanly when unset), Cal.com iframe with promise copy, and fires `VeCalendario` once.
   - Non-qualified branch hides Cal.com, skips `VeCalendario`, explains the reason honestly, lists practical steps, and renders the *"¿Aun así quieres que lo miremos?"* follow-up form posting to `VITE_QUIZ_NOENCAJE_WEBHOOK_URL` (or confirming cleanly when unset).

5. **Task 5 — SPA routing, landing CTAs & BookingWidget retirement (`AC-030-22`..`AC-030-25`)**
   - Added `isQuizPath()`, `isResultadoPath()`, and `navigateTo()` in `src/pages/routing.ts`.
   - Updated `src/App.tsx` to route `/quiz` and `/resultado`, capture attribution on mount across routes, and keep `/`, `/privacy`, `/privacidad`, `/legal`, and `/aviso-legal` working.
   - Updated primary CTAs in `src/components/Hero.tsx`, `src/components/NavLinks.tsx`, and `src/components/Pricing.tsx` to point to `/quiz`.
   - Retired `<BookingWidget />` from `src/components/BookingSection.tsx`, replacing it with a CTA card linking to `/quiz` (primary) and `https://cal.com/daniel-bueno-pacheco-zysyj2` (secondary).
   - Updated affected legacy landing/booking tests coherently.

## Files Created

- `src/domain/quizTracking.ts`
- `src/domain/quizQuestions.ts`
- `src/domain/quizScoring.ts`
- `src/domain/quizStorage.ts`
- `src/domain/quizValidation.ts`
- `src/domain/quizWebhook.ts`
- `src/components/quiz/QuizFooter.tsx`
- `src/components/quiz/QuizQuestionStep.tsx`
- `src/components/quiz/QuizContactForm.tsx`
- `src/components/quiz/ResultadoQualified.tsx`
- `src/components/quiz/ResultadoNotQualified.tsx`
- `src/pages/Quiz.tsx`
- `src/pages/Quiz.css`
- `src/pages/Resultado.tsx`
- `src/pages/Resultado.css`
- `src/__tests__/AC-030-01-tracking.test.ts`
- `src/__tests__/AC-030-02-scoring.test.ts`
- `src/__tests__/AC-030-03-quiz-ui.test.tsx`
- `src/__tests__/AC-030-04-result-page.test.tsx`
- `src/__tests__/AC-030-05-routing-ctas.test.tsx`

## Files Modified

- `index.html`
- `.env.example`
- `src/vite-env.d.ts`
- `src/pages/routing.ts`
- `src/App.tsx`
- `src/components/Hero.tsx`
- `src/components/NavLinks.tsx`
- `src/components/Pricing.tsx`
- `src/components/BookingSection.tsx`
- `src/styles/booking.css`
- Updated existing tests for `/quiz` CTAs, Meta Pixel `<head>` script, and direct `BookingWidget` unit mounting:
  - `src/__tests__/AC-002-frontend-confirmation.render.test.tsx`
  - `src/__tests__/AC-003-confirmation-panel.test.ts`
  - `src/__tests__/AC-003-inflight-copy.test.ts`
  - `src/__tests__/AC-008-customer-name-form.test.tsx`
  - `src/__tests__/AC-011-booking-ui.test.tsx`
  - `src/__tests__/AC-019-booking-money-story.test.ts`
  - `src/__tests__/AC-019-document-head.test.ts`
  - `src/__tests__/AC-019-hero.test.ts`
  - `src/__tests__/AC-019-page-assembly.test.ts`
  - `src/__tests__/AC-020-hero.test.ts`
  - `src/__tests__/AC-020-nav.test.ts`
  - `src/__tests__/AC-024-about-booking-faq.test.ts`
  - `src/__tests__/AC-024-hero-services.test.ts`
  - `src/__tests__/AC-024-metadata-locale.test.ts`
  - `src/__tests__/AC-024-pricing-proof.test.ts`
  - `src/__tests__/AC-026-customer-centric-responsive-landing.test.ts`
  - `src/__tests__/AC-027-ux-implementation.test.ts`
  - `src/__tests__/config-loading.test.tsx`
  - `src/__tests__/landing-units.test.ts`

## Verification Results

All commands executed in `/home/dbueno/projects/rexiAI`:

### 1. `npm run lint`
- Exit code: `0`
- Output summary: `✖ 28 problems (0 errors, 28 warnings)` (all 28 warnings are pre-existing in untouched files; 0 errors and 0 warnings across all new/modified files; cyclomatic complexity `<= 6` enforced and passing).

### 2. `npm run test`
- Exit code: `0`
- Output summary:
  - `Test Files  147 passed (147)`
  - `Tests  1062 passed | 1 skipped (1063)`
  - All 25 scenario IDs `AC-030-01`..`AC-030-25` verified present in `src/__tests__/AC-030-*.test.*` (`TRACEABILITY_OK`).

### 3. `npm run build`
- Exit code: `0`
- Output summary:
  - `tsc -b && vite build`
  - `✓ 73 modules transformed.`
  - `dist/index.html                   3.43 kB │ gzip:  1.19 kB`
  - `dist/assets/index-CshGyIOi.css   27.63 kB │ gzip:  4.46 kB`
  - `dist/assets/index-BXMtDc2G.js   310.84 kB │ gzip: 98.58 kB`
  - `✓ built in 218ms`

## Mutation testing

command: /home/dbueno/projects/rexiAI-030/.standards/scripts/run-mutation.sh --tier mvp --risk standard --evidence specs/030-quiz-funnel/30-report.md
exit: 0
at: 2026-12-25T15:11:02Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: SKIP
reason: skipped (tier: mvp)

## 40-deploy.md

# Deploy evidence

Deploy URL: https://rexi-ai-git-spec-030-quiz-funnel-danielbueno76-4270s-projects.vercel.app
Build status: pass
Health check: pass (HTTP 200)
E2E: pass
Verdict: PASS
Checked at: 2026-12-25T15:53:58Z

## 45-decisions.md

# 030 — Autopilot decisions

Condition: Acceptance criteria ambiguous — weighted score formula weights not specified numerically in `00-informal.md`.
Options: Equal weights across all 7 inputs; domain-weighted distribution summing to 1.0 prioritizing IA/DLP exposure and environment.
Chosen: Explicit weights summing to 1.0: `entorno` 0.15, `ia_confidencial` 0.20, `frecuencia_fuga` 0.20, `normativa_brechas` 0.15, `horas_manuales` 0.10, `empleados` 0.10, `rol` 0.10.
Why: Reflects DLP/IA risk signal while keeping all 6 questions and decision-maker `rol` represented in a simple, deterministic formula.
Reversibility: Single constant table in `src/domain/quizScoring.ts`; changing weights is a one-line edit.
At: 2026-12-25T13:50:00Z

Condition: Acceptance criteria ambiguous — Meta Pixel `VeCalendario` event passes `value: costeOportunidad, currency: 'EUR'`, while UI must show annual manual hours rather than a fixed incident-cost tariff.
Options: Pass `value: 0`; pass `horasAnuales` directly as EUR; compute `costeOportunidad = horasAnuales * 50` (conservative €50/h internal IT/admin cost proxy) for the Pixel event only while UI displays hours and working days only.
Chosen: Compute `costeOportunidad = horasAnuales * 50` for the Meta Pixel `VeCalendario` `value` parameter, and render only annual manual hours and equivalent working days on `/resultado`.
Why: Gives Meta Ads a meaningful positive EUR value signal proportional to lead workload without showing an unverified monetary claim in the UI.
Reversibility: Single multiplier constant in `src/domain/quizScoring.ts`.
At: 2026-12-25T13:50:00Z

Condition: Acceptance criteria ambiguous — attribution persistence behavior when a visitor navigates from a UTM-tagged landing URL to `/quiz` without query params.
Options: Overwrite `localStorage.diag_attrib` on every page load (clearing UTMs); preserve existing UTM/`fbclid` values unless new UTM/`fbclid` parameters are present in the current URL.
Chosen: Preserve previously stored UTM/`fbclid` values when the current URL has no new UTM/`fbclid` parameters, and overwrite when new attribution parameters arrive.
Why: Prevents losing ad attribution during internal SPA/page navigation from `/` to `/quiz` and `/resultado`.
Reversibility: Isolated inside `captureAttribution` in `src/domain/quizTracking.ts`.
At: 2026-12-25T13:50:00Z

Condition: Acceptance criteria ambiguous — whether retiring `BookingWidget` should delete its source files now or decouple it from `BookingSection.tsx` first.
Options: Delete `BookingWidget.tsx`, `src/components/booking/**`, and `api/bookings/**` immediately; replace `<BookingWidget />` in `BookingSection.tsx` with `/quiz` + Cal.com CTAs and leave legacy files untouched for a dedicated cleanup spec.
Chosen: Replace `<BookingWidget />` in `BookingSection.tsx` with `/quiz` and Cal.com links without deleting legacy booking backend/widget files.
Why: `00-informal.md` explicitly allows removing the old widget in a dedicated task; keeping legacy files avoids breaking unrelated booking/Stripe backend tests in this spec.
Reversibility: Completely reversible; legacy files can be removed cleanly in a follow-up spec.
At: 2026-12-25T13:50:00Z
