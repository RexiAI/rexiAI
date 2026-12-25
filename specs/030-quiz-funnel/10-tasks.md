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
