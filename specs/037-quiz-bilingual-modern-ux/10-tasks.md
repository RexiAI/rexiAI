# Tasks — 037-quiz-bilingual-modern-ux

Adapt `rexi-ai.com/quiz` (`quiz.html`, `src/funnel/*`, `src/i18n/*`) to `cuadra-web`'s typed ES/EN translation structure, `"Pregunta anterior"` / `"Previous question"` navigation, and modern single-viewport Slate/Navy UX, while keeping all 5 RexiAI cybersecurity/DLP questions, option keys, scoring weights/flags, exit flow, and webhook/Pixel/`/resultado` submission contract unchanged.

Design: `specs/037-quiz-bilingual-modern-ux/15-design.md`

---

## Task 1: Typed ES/EN Quiz Dictionary & Locale Resolver

Create Cuadra-style per-locale quiz message modules (`es` and `en` with compile-time parity) and a URL/`localStorage` locale resolver for the standalone `/quiz` funnel entry.

### Acceptance Criteria
- Create `src/i18n/quizMessages.ts` defining `QuizMessages`, `QuizQuestionMessages`, and `QUIZ_MESSAGES: Readonly<Record<Locale, QuizMessages>> = { es: QUIZ_ES, en: QUIZ_EN }`, importing `QUIZ_ES` from `src/i18n/quizMessagesEs.ts` and `QUIZ_EN` from `src/i18n/quizMessagesEn.ts`.
- Both `QUIZ_ES` and `QUIZ_EN` satisfy `QuizMessages` with identical structural keys covering: `documentTitle`, `skipToContent`, `header` (`brandLabel`, `homeAriaLabel`, `langGroupAriaLabel`, `esLabel`, `enLabel`), `hero` (`titleLead`, `titleAccent`, `subtitle`), `progress` (`eyebrow`, `stepLabel(step, total, pct)`, `finalStepLabel`, `ariaLabel`), `backLabel`, `questions` (all 5 `QuestionId` keys: `entorno`, `ia_confidencial`, `normativa_brechas`, `empleados`, `urgencia`, each containing `title`, `subtitle`, and `options` keyed by every option `value` of that question), `exit` (`title`, `body`, `backLabel`), `leadForm` (`title`, `subtitle`, `nameLabel`, `emailLabel`, `phoneLabel`, `phonePrefixAria`, `phonePlaceholder`, `companyLabel`, `backLabel`, `submitLabel`, `legalLead`, `legalLink`), `loading` (`title`, `steps` tuple of 3 strings), `consent` (`ariaLabel`, `text`, `rejectLabel`, `acceptLabel`), and `pixel` (`contentName`).
- Every Spanish question `title` and every Spanish option `label` in `QUIZ_ES.questions` matches the existing Spanish wording in `src/funnel/quizQuestionsDataA.ts` and `src/funnel/quizQuestionsDataB.ts` verbatim; `QUIZ_EN.questions` provides faithful, natural English translations for all 5 questions and all 20 option values.
- Create `src/funnel/quizLocale.ts` exporting `resolveQuizLocale()` and `applyQuizLocale(locale)`:
  - `resolveQuizLocale()` reads `?lang=` from `window.location.search` first (accepting only `'es'` or `'en'`), falls back to `localStorage.getItem('rexi-locale')` (accepting only `'es'` or `'en'`), and defaults to `'es'` when absent or invalid (never throwing when `localStorage` is unavailable).
  - `applyQuizLocale(locale)` writes `locale` to `localStorage` (`'rexi-locale'`), updates `?lang=<locale>` via `window.history.replaceState` without reloading (preserving existing query params such as UTM parameters and any URL hash), sets `document.documentElement.lang = locale`, and sets `document.title = QUIZ_MESSAGES[locale].documentTitle`.

Acceptance scenarios: `20-acceptance/AC-037-01-i18n-dictionary-locale.md`

---

## Task 2: Quiz Header, Language Switcher & Live In-Place Re-rendering

Add the top header bar with brand link, localized skip-to-content link, and `ES`/`EN` language switcher to `quiz.html`, and wire live in-place locale switching across all quiz views, form validation, and the cookie consent banner.

### Acceptance Criteria
- `quiz.html` renders a localized skip-to-content link (`<a id="skip-link" class="skip-link" href="#main">`) as the first focusable element inside `#quiz-app`.
- `quiz.html` renders a top `<header class="quiz-header">` containing a brand `<a href="/">` link and a language switcher `<div class="lang-switch" role="group" aria-label="...">` with two `<button type="button" data-lang="es">` and `<button type="button" data-lang="en">` buttons, where the active locale button has `aria-pressed="true"` and the inactive button has `aria-pressed="false"`.
- `QuizState` tracks `locale: Locale` (initialized via `resolveQuizLocale()` on `initQuizPage`), and `applyQuizLocale(locale)` runs on initial load so `<html lang>`, `<title>`, and the switcher `aria-pressed` state match the resolved locale immediately.
- Clicking `ES` or `EN` updates `ctx.state.locale`, calls `applyQuizLocale(locale)`, and re-renders the current view in-place without reloading or resetting `stepIndex`, `answers`, `firstAnswered`, or any entered values in `#quiz-nombre`, `#quiz-email`, `#quiz-phone-prefix`, `#quiz-telefono`, and `#quiz-empresa`.
- `src/funnel/consentBanner.ts` accepts/reads the active locale (and exposes a localized refresh hook called on locale change) so its `aria-label`, copy text, reject button, and accept button render in ES or EN and update live when the user toggles language while the banner is visible.
- `src/funnel/quizPage.ts` passes `ctx.state.locale` to `validateContactForm(values, true, ctx.state.locale)` instead of hardcoded `'es'`; if validation errors are currently visible when the user toggles language, they re-render in the newly selected locale.

Acceptance scenarios: `20-acceptance/AC-037-02-header-switcher-live-rerender.md`

---

## Task 3: Step-1-Only Hero, Heading Hierarchy & Compact Progress Bar

Replace the legacy eyebrow/SVG header with Cuadra's step-1-only centered `.quiz-hero`, maintain single-`<h1>` semantics across all views, and upgrade `.quiz-progress` to a compact eyebrow + native `<progress>` bar visible on questions 1–5 and on the lead form.

### Acceptance Criteria
- Remove the legacy `.funnel-eyebrow`, `.funnel-eyebrow__dot`, and `.funnel-illustration` SVG from `quiz.html`.
- Render a centered `.quiz-hero` (`#quiz-hero`) containing `<h1 id="quiz-hero-title">` with a lead span and an accent span, plus `<p id="quiz-hero-subtitle">`.
- `#quiz-hero` is visible (`hidden === false`) ONLY when the user is on question step 1 (`stepIndex === 0` in the question view); it is hidden (`hidden === true`) on steps 2–5 (`stepIndex > 0`), the exit screen, the lead form, and the preparing screen.
- Enforce single visible `<h1>` per view: on step 1, `#quiz-hero-title` is `<h1>` and `#question-title` renders as `<h2>`; on steps 2–5 (when `#quiz-hero` is hidden), `#question-title` renders as `<h1>` (preserving its `id="question-title"` and `.funnel-card__title` class); `#exit-screen`, `#form-screen`, and `#prep-screen` render their visible card title as `<h1>` (since `#quiz-hero` is hidden on those views).
- `#progress` (`.quiz-progress`) renders a compact eyebrow (`#progress-eyebrow`: `TU DIAGNÓSTICO` / `YOUR DIAGNOSTIC`), status text (`#progress-text`: `Pregunta X de 5 · Y%` / `Question X of 5 · Y%` on steps 1–5, and `Último paso · 100%` / `Final step · 100%` on the lead form), and a native `<progress id="progress-bar" max="100" value="20">` element (`aria-label` localized).
- `#progress` is visible (`hidden === false`) on steps 1–5 AND on `#form-screen`, and hidden (`hidden === true`) on `#exit-screen` and `#prep-screen`.

Acceptance scenarios: `20-acceptance/AC-037-03-hero-heading-progress.md`

---

## Task 4: "Pregunta anterior" Navigation & Selected-Option Restoration

Polish back navigation across question steps 2–5, the lead form, and the exit screen using `.quiz-nav` and `.btn-secondary`, restoring the previous step's selected answer and heading/hero state cleanly.

### Acceptance Criteria
- Inside `#question-card`, wrap `#back-btn` in `<div class="quiz-nav">` below `#question-options`; `#back-btn` uses `.btn-secondary`, is hidden on step 1 (`stepIndex === 0`), visible on steps 2–5 (`stepIndex > 0`), and displays the localized `backLabel` (`"Pregunta anterior"` in ES, `"Previous question"` in EN).
- Inside `#form-screen`, `#form-back` uses `.btn-secondary` and displays the localized `leadForm.backLabel`; inside `#exit-screen`, `#exit-back` uses `.btn-secondary` and displays the localized `exit.backLabel`.
- Clicking `#back-btn` on steps 2–5 decrements `stepIndex`, renders the previous question with its stored answer in `ctx.state.answers[question.id]` marked `aria-pressed="true"` and `.quiz-option--selected`, and updates `#progress` accordingly; when returning to step 1 (`stepIndex === 0`), `#quiz-hero` becomes visible again and `#question-title` renders as `<h2>`.
- Clicking `#form-back` on `#form-screen` returns to step 5 (`stepIndex = 4`), hides `#form-screen`, shows `#question-card` and `#progress` (`5 de 5 · 100%` / `5 of 5 · 100%`), and highlights step 5's previously selected option with `aria-pressed="true"` and `.quiz-option--selected`.
- Clicking `#exit-back` on `#exit-screen` resets `ctx.state.answers` to empty, sets `stepIndex = 0`, shows `#quiz-hero`, `#progress` (step 1), and `#question-card` with all 4 options unselected (`aria-pressed="false"`).

Acceptance scenarios: `20-acceptance/AC-037-04-back-navigation.md`

---

## Task 5: Modern Slate/Navy Design System, Clean Option Cards & Unchanged Submission Contract

Apply Cuadra's light-only Slate/Navy visual system and compact single-viewport rhythm to `quiz.html` and `src/funnel/*.css`, replace radio-dot options with clean `.quiz-option` cards, and verify that all scoring, webhook, Pixel, and `/resultado` contracts remain unchanged.

### Acceptance Criteria
- Wrap the quiz content in `.quiz-shell` (`max-width: 760px`, centered) using the light-only Slate/Navy tokens: `#0f3d5e` (accent), `#0a2a42` (accent hover), `#f0f5f9` (accent tint), `#0f172a` (ink-900), `#475569` (ink-600), `#e2e8f0` (border), `#f8fafc` (surface), `#ffffff` (card).
- Style `.quiz-header` (`57px` desktop height, `#ffffff` background, `1px solid #e2e8f0` bottom border), `.lang-switch` pill/button group, `.funnel__card` (keeping `.funnel-card` compatibility if shared with other funnel pages, `border-radius: 12px`, `border: 1px solid #e2e8f0`, `background: #ffffff`), `<progress>` (`height: 8px`, rounded pill, `#0f3d5e` fill on `#e2e8f0` track), and `.btn-secondary` (`min-height: 44px`).
- Render answer options as full-width `<button type="button" class="quiz-option">` (also retaining `.quiz-option--selected` when active) with `min-height: 46px`, `padding: 12px 16px`, `font-size: 15px`, `border-radius: 8px`, `background: #f8fafc`, `border: 1px solid #e2e8f0`, `#f0f5f9` background + `#0f3d5e` border on hover/selected, and **no** `.funnel-option__radio` radio dot element.
- Apply `2px solid #0f3d5e` `:focus-visible` outline (`outline-offset: 2px`) on all interactive quiz controls (`.skip-link`, header links, `.lang-switch` buttons, `.quiz-option`, `.btn-secondary`, form inputs/selects/submit) and disable transitions/spinner animations under `@media (prefers-reduced-motion: reduce)`.
- Compact spacing keeps step 1 (header + hero + progress + question 1 with 4 options) and steps 2–5 (header + progress + question + 4 options + `.quiz-nav`) within a single `1280×720` desktop viewport and tightly within `375×667` mobile.
- Preserve all 5 question IDs (`entorno`, `ia_confidencial`, `normativa_brechas`, `empleados`, `urgencia`), all 20 option `value` keys, `PESOS`, `calcular()`, `entorno === 'otro'` exit behavior, `buildQuizPayload()`, `POST /api/quiz-submit` with `Idempotency-Key`, Meta Pixel event names (`InitiateCheckout`, `QuizPregunta1`–`5`, `QuizDescartado`, `QuizFormularioVisto`, `QuizFormularioEnviado`), `localStorage` `diag_result` schema, and `4500ms` preparing screen navigation to `/resultado`. Update legacy assertions in `src/__tests__/AC-035-04-quiz-page.test.ts` only where they asserted removed legacy UI elements (`.funnel-eyebrow` text, `.funnel-option` selector).

Acceptance scenarios: `20-acceptance/AC-037-05-modern-style-contract.md`

---

## Open Questions
None. All requirements, visual tokens, heading hierarchy, locale precedence, and preserved scoring/submission contracts are specified in `00-informal.md`.
