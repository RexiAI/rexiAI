# AC-037-05: Modern Slate/Navy Design System, Clean Option Cards & Unchanged Submission Contract

## AC-037-17 — Clean `.quiz-option` buttons render without legacy radio dots
Given the `/quiz` page renders any question step
When the 4 answer buttons inside `#question-options` are inspected
Then every answer button has class `quiz-option` and `type="button"`
And no `.funnel-option__radio` element exists anywhere in `#question-options`
And each button displays the localized option text directly with `aria-pressed="false"` (or `"true"` when previously selected).

## AC-037-18 — Slate/Navy tokens, `.quiz-shell`, focus-visible, and reduced-motion styles are defined
Given the quiz stylesheets (`src/funnel/funnel.css`, `src/funnel/quizPage.css`)
When inspecting the CSS definitions
Then `.quiz-shell` caps width at `760px` and centers content
And the light-only Slate/Navy palette (`#0f3d5e`, `#0a2a42`, `#f0f5f9`, `#0f172a`, `#475569`, `#e2e8f0`, `#f8fafc`, `#ffffff`) is used without dark-mode overrides
And `.quiz-option` defines `min-height: 46px`, `border-radius: 8px`, `background: #f8fafc`, and `#f0f5f9` + `#0f3d5e` border on hover/selected
And `.btn-secondary` defines `min-height: 44px`
And `:focus-visible` defines `2px solid #0f3d5e`
And `@media (prefers-reduced-motion: reduce)` disables transitions and spinner animation.

## AC-037-19 — Scoring, payload, webhook, Meta Pixel, storage, and `/resultado` redirect remain unchanged in ES and EN
Given a user completes all 5 questions (`m365`, `sin_controles`, `exigencia_normativa`, `50_150`, `3-meses`) and submits valid contact details in English (`?lang=en`)
When `#quiz-form` is submitted
Then `POST /api/quiz-submit` is sent once with `Content-Type: application/json`, a UUID v4 `Idempotency-Key`, and the exact `buildQuizPayload()` JSON schema (`score: 98`, `encaja: true`, `answers` with unchanged keys/values)
And `localStorage.getItem('diag_result')` stores the unchanged `FunnelStoredResult` fields
And Meta Pixel fires the exact event sequence (`InitiateCheckout`, `QuizPregunta1`–`5`, `QuizFormularioVisto`, `QuizFormularioEnviado`) once each
And `#prep-screen` renders in English for `4500ms` before navigating to `/resultado`.

## AC-037-20 — Single-viewport layout structure without legacy header bloat
Given `quiz.html` and `src/funnel/quizPage.css`
When inspecting the DOM structure and responsive spacing rules for desktop (`1280×720`) and mobile (`375×667`)
Then `.quiz-header` uses compact `57px` desktop height, `.quiz-hero` renders only on step 1 without eyebrow badge or SVG illustration, and `.quiz-progress` uses a compact native `<progress>` bar (`height: 8px`)
And the `quiz.html` entry continues to be built by `vite.config.ts` alongside `resultado.html` and `gracias.html`.
