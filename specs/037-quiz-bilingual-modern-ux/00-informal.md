# 037 — Adapt `rexi-ai.com/quiz` to Cuadra's bilingual ES/EN structure, "Pregunta anterior", and modern UX/style

## User request (verbatim)

> check cuadra.rexi-ai.com/quiz latest changes. i would like to adapt rexi-ai.com/quiz to use the same structure for the translation of the quiz in spanish and english. also pregunta anterior. recheck cuadra web with playwright if needed to adapt ux and style but we do not need to change the questions of the quiz, just the modern style

## Context & reference (verified from `cuadra-web` latest branch `spec/011-quiz-feedback-redesign` and `rexiAI` current `/quiz`)

### Current `rexi-ai.com/quiz` state
- Served via multi-page Vite entry `quiz.html` + `src/funnel/quizPage.ts`, `src/funnel/quizPageView.ts`, `src/funnel/quizFlow.ts`, `src/funnel/funnel.css`, `src/funnel/quizPage.css`.
- Currently Spanish-only with hardcoded copy in `quiz.html`, `src/funnel/quizPageView.ts`, and `src/funnel/quizQuestionsDataA.ts` / `quizQuestionsDataB.ts`.
- Has 5 cybersecurity / DLP diagnostic questions (`entorno`, `ia_confidencial`, `normativa_brechas`, `empleados`, `urgencia`) with 4 options each, an exit screen when `entorno === 'otro'` (`salida: true`), a lead capture form (`nombre`, `email`, `telefono` with prefix, `empresa`), and a preparing screen leading to `/resultado`.
- Uses an older layout: eyebrow badge with dot + SVG dashboard illustration in `.funnel-header`, custom radio dots inside `.funnel-option`, and `← Pregunta anterior` / `← Volver` buttons.

### Target structure & UX adapted from `cuadra-web` (`spec/011-quiz-feedback-redesign`)
1. **Bilingual ES/EN translation structure (matching `cuadra-web/src/i18n/`)**:
   - Mirror Cuadra's typed per-locale quiz dictionary structure: `QUIZ_MESSAGES: Record<Locale, QuizMessages> = { es: QUIZ_ES, en: QUIZ_EN }` (separate `es` and `en` modules with full parity across `hero`, `progress`, `backLabel`, `questions[questionId].{title, subtitle, options[value].label}`, `exit`, `leadForm`, `loading`, `pixel`, and page `<title>` / `document.documentElement.lang`).
   - Locale resolution & persistence compatible with `rexiAI`'s existing `rexi-locale` / `?lang=es|en` convention: URL `?lang=es|en` wins over `localStorage` (`rexi-locale`), defaulting to `'es'`. Toggling language updates `localStorage`, syncs `?lang=` in the URL without reloading, updates `<html lang>` and `<title>`, and re-renders the current quiz view in-place without losing the user's current step, selected answers, or entered form values.
   - Top header bar with brand link to `/` and an `ES` / `EN` language switcher (`role="group"`, `aria-pressed` on the active button), matching Cuadra's `Header` / `.lang-switch` pattern.
2. **"Pregunta anterior" / "Previous question" navigation**:
   - Keep and polish the back button on questions 2–5 (`stepIndex > 0`) and on the lead form step using Cuadra's `.quiz-nav` + `.btn-secondary` (`min-height: 44px`) pattern, localized as `"Pregunta anterior"` (ES) / `"Previous question"` (EN) on question steps and localized back label on the lead form / exit screen.
   - Navigating back restores the previous step with the previously selected option visibly highlighted (`aria-pressed="true"` + selected styling).
3. **Modern UX & visual style (adapted from `cuadra-web` `011-quiz-feedback-redesign`)**:
   - Centered single-column `.quiz-shell` (`max-width: 760px`), light-only Slate/Navy token palette (`#0f3d5e` accent, `#0a2a42` hover, `#f0f5f9` accent tint, `#0f172a` ink-900, `#475569` ink-600, `#e2e8f0` border, `#f8fafc` surface, `#ffffff` card).
   - Step-1-only centered hero header (`.quiz-hero`): `<h1>` with accent span + concise subtitle. Remove the legacy `.funnel-eyebrow` dot pill and remove the legacy `.funnel-illustration` SVG so step 1 opens cleanly without vertical bloat. On steps 2–5 and the lead form, hide `.quiz-hero` so the progress bar and card sit at the top.
   - Compact progress bar (`.quiz-progress`) visible on steps 1–5 AND on the lead form (`Pregunta X de 5 · Y%` / `Question X of 5 · Y%`, and `Último paso · 100%` / `Final step · 100%` on the lead form), with a compact eyebrow label (`TU DIAGNÓSTICO` / `YOUR DIAGNOSTIC`) and native `<progress>` bar (`height: 8px`, rounded pill).
   - Modern `.funnel__card` (`border-radius: 12px`, `border: 1px solid #e2e8f0`, `background: #ffffff`) with full-width `.quiz-option` buttons (`min-height: 46px`, clean text without radio circles, subtle `#f8fafc` background, `#f0f5f9` + `#0f3d5e` border on hover/selected, `aria-pressed`, `2px solid #0f3d5e` `:focus-visible` outline, `prefers-reduced-motion` respected).
   - Compact no-scroll vertical rhythm so step 1 (header + hero + progress + question 1 with 4 options) and steps 2–5 (header + progress + question + 4 options + back button) fit cleanly within a single viewport on desktop (`1280×720`) without requiring vertical scrolling (and tightly on mobile `375×667`).
4. **Hard constraint — do NOT change the quiz questions or scoring/submission contract**:
   - Keep the exact 5 RexiAI cybersecurity/DLP questions (`entorno`, `ia_confidencial`, `normativa_brechas`, `empleados`, `urgencia`), their exact option `value` keys, their Spanish wording, their scoring weights/flags (`PESOS`, `score`, `flag`, `salida`, `conFecha`), the `entorno === 'otro'` exit flow, and the existing webhook / Meta Pixel / `/resultado` submission contract unchanged.
   - Provide faithful, natural English translations in the new EN quiz dictionary module matching each of the 5 existing questions and all 20 options.
   - Form validation error messages (`validateContactForm`) must use the active locale (`'es'` or `'en'`) instead of hardcoded `'es'`.

## Out of scope
- Changing any question IDs, option values, scoring formulas, or backend API / webhook payload schemas.
- Redesigning `/resultado` or `/gracias` pages beyond preserving compatibility with `/quiz` navigation and stored session data.

## Playwright live analysis of `cuadra-web` (`/quiz`, `spec/011-quiz-feedback-redesign`)
Verified directly in Playwright at `1280×720` (desktop) and `375×667` (mobile):
- **Header (`57px` tall)**: white bar with brand link to `/` and `role="group"` language switcher (`ES` / `EN` buttons with `aria-pressed`). Includes a localized skip-to-content link (`Saltar al contenido` / `Skip to content` -> `#main`).
- **Step 1 hero (`.quiz-hero`)**: shown ONLY on step 1 (`stepIndex === 0`). Uses `<h1>` with accent span (`30px` desktop, `700` weight) + subtitle. Question 1 card uses `<h2>`.
- **Steps 2–5 transition**: `.quiz-hero` is removed from view; progress bar (`37px` tall) moves to the top (`Pregunta 2 de 5 · 40%` / `Question 2 of 5 · 40%`); question card title promotes to `<h1>`; `"Pregunta anterior"` / `"Previous question"` button renders in `.quiz-nav` below the options.
- **Live ES ↔ EN toggle**: clicking `EN` on step 2 immediately updates URL to `?lang=en` (without reload), updates `document.title` and `<html lang="en">`, and re-renders the header, skip link, progress bar, question title/options, back button, and cookie consent banner in English while keeping the user on step 2 with all prior answers intact.
- **Back navigation**: clicking `"Previous question"` returns to step 1, restores `.quiz-hero`, and marks the previously chosen option with `aria-pressed="true"` and selected styling.
- **Single-viewport fit**: on `1280×720` desktop, card bottom is at `673px` (< `720px`) with `46px` tall `.quiz-option` buttons (`padding: 12px 16px`, `font-size: 15px`, `border-radius: 8px`, `background: #f8fafc`, `border: 1px solid #e2e8f0`); on `375×667` mobile, the 4th option bottom sits at `663px` (< `667px`).

