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
