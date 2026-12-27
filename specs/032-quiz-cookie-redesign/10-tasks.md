# Spec 032 — Tasks: Rediseño del quiz (5 preguntas + gancho económico + bilingüe ES/EN) y banner de cookies en español

Design: `specs/032-quiz-cookie-redesign/15-design.md`
Goal contract: omitted (no pre-existing yes/no verifier script on base branch; using SDD)

## Task 1 — Banner de cookies (ES/EN) y revocación bilingüe desde el pie de página
**Files:** `src/components/CookieConsentBanner.tsx`, `src/components/CookieConsentBanner.css`, `src/components/Footer.tsx`, `src/components/quiz/QuizFooter.tsx`, `src/styles/footer-result.css`, `src/i18n/locales/es/support.ts`, `src/i18n/locales/en/support.ts`
**Acceptance:** `specs/032-quiz-cookie-redesign/20-acceptance/AC-032-01-cookie-banner-footer.md`

- `CookieConsentBanner.tsx` defines exact ES copy (`region`: `'Preferencias de cookies'`, `title`: `'Usamos cookies analíticas para mejorar tu experiencia'`, `body`: `'Utilizamos cookies analíticas y de medición para entender cómo usas la web, medir nuestras campañas y mejorar tu experiencia. Puedes aceptarlas o rechazarlas en cualquier momento.'`, `policyLink`: `'Política de Privacidad'`, `policyHref`: `'/privacy'`, `reject`: `'Rechazar'`, `accept`: `'Aceptar'`) and exact EN copy (`region`: `'Cookie preferences'`, `title`: `'We use analytics cookies to improve your experience'`, `body`: `'We use analytics and measurement cookies to understand how you use the site, measure our campaigns, and improve your experience. You can accept or reject them at any time.'`, `policyLink`: `'Privacy Policy'`, `policyHref`: `'/privacy'`, `reject`: `'Reject'`, `accept`: `'Accept'`). Both locales link strictly to canonical English `/privacy`.
- Confirmed button style in `CookieConsentBanner.css`: `Rechazar` / `Reject` is outline (`background: var(--color-white)`, `color: var(--color-accent)`, `border: 1px solid var(--color-accent-border)`) and `Aceptar` / `Accept` is solid fill (`background: var(--color-accent)`, `color: var(--color-white)`, `border: 1px solid var(--color-accent)`), rendered side-by-side on the first layer with identical `min-height: 44px`, `padding: var(--space-3) var(--space-6)`, `font-size: var(--text-sm2)`, and `font-weight: 600`.
- `loadMetaPixel()` is invoked inside `useConsentState` only when `consent === 'accepted'`; it is never called when `consent === null` or `consent === 'rejected'`.
- `CookieConsentBanner.css` introduces no raw hexadecimal color literals (`#...`); colors use CSS custom properties from `src/index.css`.
- `src/content/analyticsDisclosure.ts` remains unchanged and free of en-dash/em-dash (`–`/`—`) characters so `AC-027-privacy-analytics-disclosure.test.ts` stays green.
- `src/i18n/locales/es/support.ts` adds `footer.cookiePreferences: 'Preferencias de cookies'` and `src/i18n/locales/en/support.ts` adds `footer.cookiePreferences: 'Cookie preferences'`.
- `Footer.tsx` renders `<button type="button" className="footer__link footer__link--btn" onClick={clearCookieConsent}>{dict.footer.cookiePreferences}</button>` (preserving exactly 2 `a.footer__link` anchors required by `AC-023-render-structure.test.ts`).
- `QuizFooter.tsx` uses `useI18n()` to render localized labels with strictly canonical English `href`s (`es`: `Política de privacidad` → `/privacy`, `Aviso legal` → `/legal`, button `Preferencias de cookies`; `en`: `Privacy policy` → `/privacy`, `Legal notice` → `/legal`, button `Cookie preferences`) calling `clearCookieConsent()`.
- `.footer__link--btn` in `src/styles/footer-result.css` resets browser button chrome (`background: transparent`, `border: 0`, `padding: 0`, `font: inherit`, `cursor: pointer`) while keeping `.footer__link` `min-height: 44px`, underline, and color token.
- Clicking either footer button removes `localStorage.rexi_cookie_consent`, dispatches `CONSENT_CHANGE_EVENT`, and causes `CookieConsentBanner` to render again immediately.

## Task 2 — Dominio del quiz: 5 preguntas, pesos 1.00, 4 categorías e i18n (`locale = 'es'`)
**Files:** `src/domain/quizTypes.ts`, `src/domain/quizQuestionsDataA.ts`, `src/domain/quizQuestionsDataB.ts`, `src/domain/quizQuestions.ts`, `src/domain/quizScoring.ts`, `src/domain/quizScoringFactors.ts`, `src/domain/quizScoringReport.ts`, `src/domain/quizCategoryCopy.ts`, `src/domain/quizValidation.ts`, `src/pages/quizSubmission.ts`, `api/_lib/quiz/quizEmailBody.ts`
**Acceptance:** `specs/032-quiz-cookie-redesign/20-acceptance/AC-032-02-quiz-domain-5q.md`

- `QuestionId` in `src/domain/quizTypes.ts` contains exactly `'entorno' | 'ia_confidencial' | 'normativa_brechas' | 'horas_manuales' | 'empleados'` (removing `'frecuencia_fuga'`).
- Pure domain helpers accept an optional `locale: Locale = 'es'` parameter (keeping default Spanish exports `QUIZ_QUESTIONS` and `ROL_OPTIONS` intact for backend email rendering and existing tests):
  - `getQuizQuestions(locale: Locale = 'es'): readonly QuizQuestion[]`
  - `getRolOptions(locale: Locale = 'es'): readonly RolOption[]`
  - `buildCategories(factors, answers, entornoOtro = '', locale: Locale = 'es')`
  - `validateContactForm(values, requiresPhone, locale: Locale = 'es')`
- All 5 question titles, subtitles, options, `ROL_OPTIONS`, category names/summaries, and validation messages have exact ES and EN text matching Sections 2.1, 2.2, and 2.3 of `00-informal.md`.
- Question weights are `entorno: 0.20`, `ia_confidencial: 0.25`, `normativa_brechas: 0.20`, `horas_manuales: 0.15`, `empleados: 0.10`, plus `ROL_WEIGHT = 0.10` (total `1.00`).
- Scoring caps (`1 red <= 38`, `>=2 red <= 20`, disqualifier `= 0`), qualification threshold (`score >= 40 && !hasDisqualifier`), and impact formulas (`horasAnuales = Math.round(horasSemana * 48)`, `diasLaborablesAnuales = Math.round(horasAnuales / 8)`, `costeOportunidad = horasAnuales * 50`) remain unchanged.
- `buildCategories` removes all references to `frecuencia_fuga` and returns 4 localized categories in order:
  1. ES `Entorno corporativo` / EN `Corporate environment` → `factors.entorno.score`
  2. ES `Fuga en IA y canales externos` / EN `AI & external channel leakage` → `factors.ia_confidencial.score`
  3. ES `Cumplimiento y brechas` / EN `Compliance & breaches` → `factors.normativa_brechas.score`
  4. ES `Carga manual y escala` / EN `Manual load & scale` → `Math.round((factors.horas_manuales.score + factors.empleados.score) / 2)`
- `envSummary` and `complianceSummary` in `src/domain/quizCategoryCopy.ts` accept `locale: Locale = 'es'` and describe corporate environment controls separately from AI/external channels.
- `validateContactForm` returns localized ES/EN messages for empty `nombre`, invalid `email`, missing required `telefono`, invalid `telefono` (< 6 digits), and empty `rol`.
- `INITIAL_ANSWERS` in `src/pages/quizSubmission.ts` and `QUESTION_LABELS` in `api/_lib/quiz/quizEmailBody.ts` contain exactly the 5 active keys (no `frecuencia_fuga`).
- Every edited function stays at cyclomatic complexity `<= 6`.

## Task 3 — Rediseño visual bilingüe de `/quiz` basado en la captura de referencia de `automatizado.es`
**Files:** `src/pages/routing.ts`, `src/pages/Quiz.tsx`, `src/pages/useQuizFlow.ts`, `src/pages/Quiz.css`, `src/pages/QuizForm.css`, `src/components/quiz/QuizQuestionStep.tsx`, `src/components/quiz/QuizContactForm.tsx`, `src/components/quiz/QuizContactFields.tsx`, `src/components/quiz/QuizPhoneField.tsx`, `src/components/quiz/QuizRolField.tsx`
**Acceptance:** `specs/032-quiz-cookie-redesign/20-acceptance/AC-032-03-quiz-ui-redesign.md`

- **Canonical English URI contract (`src/pages/routing.ts`):**
  - Export `isResultPath()` returning `true` for both `/result` (canonical) and `/resultado` (legacy alias), ignoring trailing slashes.
  - Keep `isResultadoPath` exported as an alias to `isResultPath` for import compatibility.
  - Keep `/privacidad` accepted as a legacy alias in `isPrivacyPath()` (required by `src/__tests__/privacy-page.test.tsx`) and `/aviso-legal` accepted as a legacy alias in `isLegalNoticePath()` (required by `src/__tests__/AC-023-mutation-kill.test.ts`).
  - Leave serverless API routes (`api/quiz-submit.ts`, `api/quiz-noencaja.ts`, `api/admin.ts`, `api/config.ts`) unchanged.
- `useQuizFlow.ts` navigates to canonical `'/result'` (instead of `'/resultado'`), sets `document.title` based on active `locale` (`es`: `'Diagnóstico DLP y Automatización · RexiAI'`, `en`: `'DLP & Automation Diagnostic · RexiAI'`), and passes `locale` to `validateContactForm`, without resetting `stepIndex`, `answers`, `entornoOtro`, `contact`, or `errors` when switching `ES ↔ EN`.
- `Quiz.tsx` renders `<LegalPageNav showLanguageSwitcher={true} />` (or default `true`) so the `ES / EN` pill switcher sits top-right opposite the `RexiAI` brand.
- On question steps (`!flow.isContactStep`), `Quiz.tsx` renders centered `<header className="quiz-header">` above `.quiz-progress` and `.quiz-card`:
  - `.quiz-eyebrow-pill` (border `1px solid var(--color-border-200)`, `border-radius: var(--radius-full)`, dot `--color-accent`, uppercase): ES `DIAGNÓSTICO GRATUITO DE FUGA DE DATOS Y AUTOMATIZACIÓN` / EN `FREE DATA LEAKAGE & AUTOMATION DIAGNOSTIC`.
  - `<h1>` `.quiz-header__title` in two tones (first clause `--color-ink-600`, second clause `--color-ink-900` weight `700`):
    - ES: `Descubre cuánto dinero estáis perdiendo` `por fugas de datos y procesos manuales`
    - EN: `Discover how much money you are losing` `to data leaks and manual processes`
  - `<p className="quiz-header__subtitle">`:
    - ES: `5 preguntas · 1 minuto · te llevas la cifra en pantalla, en euros y con tus propios números`
    - EN: `5 questions · 1 minute · get your figure on screen, in euros and with your own numbers`
- `.quiz-progress` renders a `.quiz-progress__top` flex row (`justify-content: space-between`) above `<progress value={stepIndex + 1} max={totalSteps + 1} />`:
  - Left `.quiz-progress__label`: ES `TU DIAGNÓSTICO · Pregunta {n} de 5` / EN `YOUR DIAGNOSTIC · Question {n} of 5` (contact step: ES `TU DIAGNÓSTICO · Último paso` / EN `YOUR DIAGNOSTIC · Final step`).
  - Right `.quiz-progress__pct`: `Math.round(((stepIndex + 1) / (totalSteps + 1)) * 100)%` (`17%`, `33%`, `50%`, `67%`, `83%`, `100%`).
- `QuizQuestionStep.tsx` removes the old 6-question eyebrow, reads localized questions via `getQuizQuestions(locale)`, renders the question title as `<h2>` (single `<h1>` per page), localizes the `entorno_otro` label/placeholder/`Continuar`/`Continue` button and `← Pregunta anterior`/`← Previous question` button.
- `QuizContactForm.tsx` owns the single `<h1>` on the contact step (`.quiz-header` omitted when `flow.isContactStep`) and localizes title (`¿A dónde te mandamos el informe?` / `Where should we send your report?`), subtitle, submit button (`Ver mi informe →` / `See my report →`; submitting `Calculando informe...` / `Calculating report...`), back button (`← Volver` / `← Back`), and RGPD notice + canonical policy link (`/privacy` in both ES and EN).
- `QuizContactFields.tsx`, `QuizPhoneField.tsx`, and `QuizRolField.tsx` localize all field labels, required/optional markers, `aria-label` on the international dial code select (`Prefijo internacional` / `International dial code`), placeholder (`Selecciona una opción` / `Select an option`), and role options via `getRolOptions(locale)`.
- `Quiz.css` sets `.quiz-page` `background: var(--color-white)`, `.quiz-main` `max-width: 640px`, `.quiz-card` `background: var(--color-surface-50)` with `1px solid var(--color-border-200)` and `border-radius: var(--radius-lg)`, and `.quiz-option` `background: var(--color-white)` with `min-height: 48px`, `display: flex`, `align-items: center`, `gap: var(--space-3)`, and left circular `.quiz-option__radio` indicator (inner dot when `.quiz-option--selected` / `aria-pressed="true"`).
- No raw hexadecimal color literals (`#...`) are introduced in `Quiz.css` or `QuizForm.css`.

## Task 4 — Helper de importe en euros y `/result` 100 % bilingüe
**Files:** `src/domain/quizFormat.ts`, `src/pages/Resultado.tsx`, `src/components/quiz/ResultadoQualified.tsx`, `src/components/quiz/ResultadoNotQualified.tsx`, `src/components/quiz/ResultadoFollowUpForm.tsx`, `src/pages/Resultado.css`
**Acceptance:** `specs/032-quiz-cookie-redesign/20-acceptance/AC-032-04-resultado-coste.md`

- New pure module `src/domain/quizFormat.ts` exports `formatEuroAmount(amount: number): string`, formatting integer euro amounts with explicit `.` thousands grouping and trailing ` €` (e.g. `0` → `'0 €'`, `4800` → `'4.800 €'`, `28800` → `'28.800 €'`, never omitting the thousands separator on 4-digit amounts).
- `Resultado.tsx` renders `<LegalPageNav showLanguageSwitcher={true} />` and updates `document.title` based on `locale` (`es`: `'Resultado de tu diagnóstico · RexiAI'`, `en`: `'Your diagnostic result · RexiAI'`).
- `ResultadoQualified.tsx` derives the 4 category names and summaries dynamically in the active `locale` from stored `result.answers`, `result.entorno_otro`, and category/factor scores (calling `evaluateQuiz` / `buildCategories` cleanly) so toggling `ES ↔ EN` immediately re-renders the full report without retaking the quiz.
- `ResultadoQualified.tsx` renders all UI copy in ES and EN: risk badge (`Riesgo crítico` / `Critical risk`, `Prioridad alta` / `High priority`, `Prioridad media` / `Medium priority`), personalized `verdictHeading`, hero subtitle, categories section heading, optional VSL heading & iframe title, Cal.com section heading, promise copy (`CALENDAR_PROMISE_COPY` ES + EN equivalent), and iframe `title` (`Reservar sesión de diagnóstico en Cal.com` / `Book diagnostic session on Cal.com`).
- `ResultMetrics` renders 4 metrics in order:
  1. `formatEuroAmount(result.costeOportunidad)` (e.g. `28.800 €`) — highlighted first metric (`.resultado-metric--highlight`) with ES `coste anual estimado en tareas manuales (~{w} h/sem × 48 semanas × 50 €/h)` / EN `estimated annual cost of manual tasks (~{w} h/week × 48 weeks × 50 €/h)`.
  2. `{result.horasAnuales}` (e.g. `576`) — ES `horas manuales perdidas al año (~{w} h/sem × 48 semanas)` / EN `manual hours lost per year (~{w} h/week × 48 weeks)`.
  3. `{result.diasLaborablesAnuales}` (e.g. `72`) — ES `días laborables equivalentes` / EN `equivalent working days`.
  4. `{result.score}/100` — ES `índice de exposición` / EN `exposure score`.
- `ResultadoNotQualified.tsx` and `ResultadoFollowUpForm.tsx` localize badge, all 3 disqualification reason headings/bodies (preserving `<20 empleados` in ES and `<20 employees` in EN), practical steps title and 3 steps, follow-up heading/description, form labels/placeholder/button (`Enviar consulta` / `Send inquiry`, `Enviando...` / `Sending...`), confirmation (`role="status"`), and error (`role="alert"`).
- `VeCalendario` consent-gated tracking, optional `https:` VSL block, and pre-filled Cal.com embed remain intact; `Resultado.css` introduces no raw hex literals.

## Task 5 — Actualización de tests `AC-030-*`, nuevos tests `AC-032-*` y script E2E CDP bilingüe
**Files:** `src/__tests__/AC-030-02-scoring.test.ts`, `src/__tests__/AC-030-03-quiz-ui.test.ts`, `src/__tests__/AC-030-04-result-page.test.ts`, `src/__tests__/AC-030-05-routing-ctas.test.ts`, `src/__tests__/AC-032-cookie-banner.test.tsx`, `src/__tests__/AC-032-quiz-redesign.test.tsx`, `src/__tests__/AC-032-resultado-i18n.test.tsx`, `tests/e2e/quiz-and-cookies.e2e.ts`
**Acceptance:** `specs/032-quiz-cookie-redesign/20-acceptance/AC-032-05-e2e-verification.md`

- `AC-030-02-scoring.test.ts`, `AC-030-03-quiz-ui.test.ts`, `AC-030-04-result-page.test.ts`, and `AC-030-05-routing-ctas.test.ts` are updated to remove `frecuencia_fuga`, assert 5 questions (`Pregunta X de 5`), assert updated weights (`entorno 0.20`, `ia_confidencial 0.25`, `sum 1.0`), assert the 4 new category names, assert `Ver mi informe →` + `28.800 €`, assert canonical navigation to `/result`, and assert `isResultPath()` / `isResultadoPath()` match both `/result` and legacy `/resultado`.
- New `AC-032-*` Vitest test files cover every scenario ID in `specs/032-quiz-cookie-redesign/20-acceptance/AC-032-*.md` with the ID in the test name.
- `tests/e2e/quiz-and-cookies.e2e.ts` follows the zero-dependency plain-node CDP pattern of `tests/e2e/landing.e2e.ts` (`REXI_E2E_SITE_URL=... node tests/e2e/quiz-and-cookies.e2e.ts`) and verifies:
  - Cookie banner ES copy, canonical `/privacy` href, equal-height `"Rechazar"` (outline) / `"Aceptar"` (solid) buttons (`>= 44px`), Meta Pixel script absent before accepting, `localStorage.rexi_cookie_consent` persistence, and reopening via `"Preferencias de cookies"` in the footer.
  - `/quiz`: `LanguageSwitcher` visible, eyebrow pill, two-tone `<h1>`, subtitle `5 preguntas · 1 minuto · te llevas la cifra en pantalla, en euros y con tus propios números`, progress with `%` (`17%`..`100%`), live `ES ↔ EN` switch preserving current step & answers, completing all 5 questions + contact form via `"Ver mi informe →"`, and navigating to canonical `/result`.
  - `/result`: `28.800 €`, `576`, `72`, 4 category headings, Cal.com iframe `src`, canonical `/privacy` and `/legal` footer hrefs in both locales, live `ES ↔ EN` switch re-rendering metrics, categories, and `QuizFooter` in English and back to Spanish, plus legacy `/resultado` alias rendering.
  - No horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`) at desktop (`1280px`) and mobile (`390px`) viewports.
- `npm run lint`, `npm run test`, and `npm run build` exit `0`.

## Open questions

None — all review questions were resolved on 2026-12-27 (outline vs solid cookie buttons confirmed, `automatizado.es` light-theme reference screenshot incorporated, full ES/EN bilingual coverage adopted across `/quiz`, `/result`, and `QuizFooter`, and canonical English URIs `/`, `/quiz`, `/result`, `/privacy`, `/legal`, `/login` mandated with legacy aliases preserved in `routing.ts`).
