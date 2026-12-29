# Design Spec: 037-quiz-bilingual-modern-ux

## Design Read
A crisp, single-viewport bilingual B2B security diagnostic that feels like a calm executive assessment tool—zero marketing clutter, instant feedback, and effortless back-and-forth navigation in Spanish or English.

## Dial Values
- DESIGN_VARIANCE: 3 — High-trust B2B diagnostic funnel aligned directly with `cuadra-web` (`spec/011-quiz-feedback-redesign`); predictable centered single-column flow beats visual novelty.
- MOTION_INTENSITY: 2 — Subtle state transitions on option hover/selection and progress bar fill only; zero distracting entrance choreography, fully disabled under `prefers-reduced-motion: reduce`.
- VISUAL_DENSITY: 4 — Compact executive rhythm tuned so step 1 (header + hero + progress + 4 options) and steps 2–5 (header + progress + 4 options + back button) fit inside a `1280×720` desktop viewport and tightly inside `375×667` mobile without scroll fatigue.

## Design System / Foundation
Standalone lightweight CSS token system (no third-party UI kit or runtime CSS-in-JS) matching `cuadra-web` (`spec/011-quiz-feedback-redesign`) and RexiAI's existing `src/funnel/funnel.css` + `src/funnel/quizPage.css` architecture.

## Global Tokens
- Font: `Geist, system-ui, -apple-system, sans-serif` (weights 400, 600, 700)
- Accent color: `#0f3d5e` (Navy Primary; `#0a2a42` hover; `#f0f5f9` soft tint)
- Neutral base: Slate (`#0f172a` ink-900, `#475569` ink-600, `#e2e8f0` border, `#f8fafc` surface, `#ffffff` card)
- Corner-radius system: Soft `8px` controls (`.quiz-option`, `.btn-secondary`, inputs, `.lang-switch` buttons) + `12px` card container (`.funnel__card`) + `9999px` pill for `<progress>`
- Theme: Light-only (explicitly locked; no dark mode toggle)
- Icon library: None required (clean typographic buttons and native HTML `<progress>`, zero decorative SVGs)

## Design Laws

| Task | Law | Applies to | Concrete consequence | How a reviewer checks it |
|---|---|---|---|---|
| 2 | Jakob's | Top header + ES/EN switcher | Top white bar (`57px`) with brand link on left and `ES`/`EN` segmented group (`role="group"`, `aria-pressed`) on right, matching Cuadra and standard B2B SaaS headers | Inspect header DOM and layout at `1280×720` and `375×667` |
| 2 | Fitts's | Language switcher & skip link | `ES`/`EN` buttons have `min-height: 36px` (desktop) / `44px` touch target padding with clear hit area and `gap: 4px`; skip-to-content link appears visibly on focus | Measure computed button dimensions and tab-focus the skip link |
| 2 | Doherty | Live ES ↔ EN switch | Toggling language re-renders DOM synchronously in-place (< 50 ms, well under 400 ms) with zero page reload and zero state loss | Toggle `ES`/`EN` on step 2 and on the lead form; verify instant update and preserved step/inputs |
| 3 | Hick's | Step-1 hero & legacy clutter removal | Remove legacy `.funnel-eyebrow` dot badge and `.funnel-illustration` SVG; hide `.quiz-hero` after step 1 so each screen presents only 1 question + 4 options | Inspect DOM on step 1 and step 2; confirm `.funnel-illustration` and `.funnel-eyebrow` are absent and `#quiz-hero` is hidden on step 2 |
| 3 | Goal-Gradient / Zeigarnik | Compact `.quiz-progress` | Native `<progress>` + eyebrow (`TU DIAGNÓSTICO` / `YOUR DIAGNOSTIC`) + step/percentage text stays visible across steps 1–5 (`20%`→`100%`) and lead form (`Último paso · 100%`) | Step through Q1→Q5→Form and verify `<progress value>` and status label at each step |
| 3 | Gestalt (Common Region & Hierarchy) | Heading promotion & card grouping | Single visible `<h1>` per view (hero on step 1, promoted card title on steps 2–5/form/exit/prep) and single bordered `.funnel__card` grouping title, options, and nav | Inspect `h1`/`h2` tags in DOM on step 1 vs step 2 vs form |
| 4 | Fitts's | Back navigation (`.btn-secondary`) | `#back-btn`, `#form-back`, and `#exit-back` enforce `min-height: 44px`, placed consistently in `.quiz-nav` below options or left of submit | Measure computed height (`>= 44px`) and verify placement on steps 2–5, form, and exit screen |
| 4 | Tesler's | State restoration on back | System preserves selected answer per `QuestionId`, restores `aria-pressed="true"` + `.quiz-option--selected` on back, and clears answers only when exiting via `entorno === 'otro'` | Answer Q1→Q2, click back, verify Q1 option has `aria-pressed="true"` and selected style |
| 5 | Miller's | Single-question card chunking | Exactly 1 question with 4 concise full-width `.quiz-option` cards per screen, no radio dot clutter, generous `12px 16px` padding | Count `.quiz-option` elements per step (4) and verify absence of `.funnel-option__radio` |
| 5 | Von Restorff | Accent discipline | `#0f3d5e` accent reserved strictly for hero accent span, progress bar fill, selected/hovered option border, primary submit CTA, and `:focus-visible` ring | Inspect computed styles across the page; verify no competing secondary accent hues |

**Deliberate violations** (reason + compensating control):
- None. All core laws are applied directly to the diagnostic flow.

**Judged inapplicable for this spec** (so omissions are visible):
- Peak-End (full outcome screen) — `/resultado` and `/gracias` are explicitly out of scope for spec 037; only the preparing transition screen (`4500ms`) is touched here.
- Serial Position — the 4 options per question follow existing severity/size ordering from `quizQuestionsDataA.ts` / `quizQuestionsDataB.ts`, which is locked by the hard constraint not to alter questions or option order.

## Per-Task Directives

### Task 2: Quiz Header, Language Switcher & Live In-Place Re-rendering
- Layout: Full-width sticky/static top bar (`.quiz-header`, `height: 57px`, `background: #ffffff`, `border-bottom: 1px solid #e2e8f0`) with inner container aligned to `.quiz-shell` (`max-width: 760px`, `display: flex`, `justify-content: space-between`, `align-items: center`).
- Components: Visually hidden `.skip-link` revealed on `:focus-visible`, brand text link (`RexiAI`, `href="/"`), and `.lang-switch` (`role="group"`) containing two `<button type="button">` items (`ES`, `EN`).
- Typography: Brand `16px` `700` `#0f172a`; switcher buttons `13px` `600`, active `#ffffff` on `#0f3d5e`, inactive `#475569` on transparent/hover `#f0f5f9`.
- Motion: Static (instant state switch on click; no animated sliding pill required).
- A11y: `aria-pressed="true"|"false"` on `ES`/`EN` buttons; `aria-label` on `role="group"` localized; contrast >= 7:1 for active switcher (`#ffffff` on `#0f3d5e`) and >= 4.5:1 for inactive (`#475569` on `#ffffff`).
- Anti-patterns to avoid: Do not reload the page on language toggle; do not use a `<select>` dropdown for only 2 locales; do not reset form inputs or quiz step when switching language.
- Watch items (Coder must check): Ensure `?lang=` update via `history.replaceState` preserves existing UTM query parameters and hash; ensure consent banner re-translates if visible when toggling language.

### Task 3: Step-1-Only Hero, Heading Hierarchy & Compact Progress Bar
- Layout: Centered single-column stack inside `.quiz-shell` (`max-width: 760px`, centered via `margin: 0 auto`): `#quiz-hero` (centered text, `margin-bottom: 16px`, hidden when `stepIndex > 0` or non-question step) -> `#progress` (`.quiz-progress`, compact `~37px` height) -> active `.funnel__card`.
- Components: `#quiz-hero` (`<h1>` with `.quiz-hero__accent` span + `<p class="quiz-hero__subtitle">`), `#progress` (`.quiz-progress__meta` row with eyebrow + step/pct text, plus native `<progress id="progress-bar" max="100">`).
- Typography: Hero `<h1>` `30px` desktop (`clamp(22px, 5vw, 30px)`), `700` weight, `line-height: 1.2`, `#0f172a` with `#0f3d5e` accent span; hero subtitle `15px` `#475569`; progress eyebrow `11px` `700` uppercase `letter-spacing: 0.06em` `#0f3d5e`; progress status `12px` `600` `#475569`.
- Motion: Subtle `transition: width 250ms ease` (or native `<progress>` value transition) disabled under `prefers-reduced-motion: reduce`.
- A11y: Exactly one visible `<h1>` per view (hero on step 1 with question title as `<h2>`; question/form/exit/prep title promoted to `<h1>` when hero is hidden); `<progress>` carries localized `aria-label`.
- Anti-patterns to avoid: Do not keep `.funnel-eyebrow__dot` decorative pill or `.funnel-illustration` SVG; do not hide `.quiz-progress` on the lead form.
- Watch items (Coder must check): When swapping `#question-title` between `<h2>` (step 1) and `<h1>` (steps 2–5), preserve `id="question-title"` and `.funnel-card__title` so tests and styles stay consistent.

### Task 4: "Pregunta anterior" Navigation & Selected-Option Restoration
- Layout: `.quiz-nav` flex container (`margin-top: 14px`, `display: flex`, `justify-content: flex-start`) inside `#question-card` below `#question-options`; on `#form-screen`, `.funnel-actions` places `#form-back` (`.btn-secondary`) beside `#quiz-submit` (`.funnel-btn--primary`).
- Components: `.btn-secondary` (`min-height: 44px`, `padding: 10px 16px`, `border-radius: 8px`, `border: 1px solid #e2e8f0`, `background: #ffffff`, `color: #0f3d5e`, hover `#f0f5f9` + `#0f3d5e` border).
- Typography: `14px` `600` weight; localized copy (`"Pregunta anterior"` / `"Previous question"` on questions, localized back copy on form and exit).
- Motion: Subtle `150ms ease` background/border transition, disabled under `prefers-reduced-motion: reduce`.
- A11y: `min-height: 44px` touch target; `2px solid #0f3d5e` `:focus-visible` outline; restored option carries `aria-pressed="true"`.
- Anti-patterns to avoid: Do not show `#back-btn` on step 1; do not leave stale `aria-pressed="true"` after exiting via `entorno === 'otro'` and clicking back.
- Watch items (Coder must check): Returning from `#form-screen` (`stepIndex === 5`) must land on `stepIndex === 4` (question 5) with question 5's answer visibly selected and progress updated to `5 de 5 · 100%` / `5 of 5 · 100%`.

### Task 5: Modern Slate/Navy Design System, Clean Option Cards & Unchanged Submission Contract
- Layout: Centered `.quiz-shell` (`max-width: 760px`) with compact vertical rhythm (`padding: 20px 16px` desktop, `12px 12px` mobile) so step 1 card bottom fits under `720px` at `1280×720` and tightly within `667px` at `375×667`.
- Components: `.funnel__card` (`border-radius: 12px`, `border: 1px solid #e2e8f0`, `background: #ffffff`, `padding: 24px` desktop / `16px` mobile), `.quiz-option` (`width: 100%`, `min-height: 46px`, `padding: 12px 16px`, `border-radius: 8px`, `border: 1px solid #e2e8f0`, `background: #f8fafc`, `color: #0f172a`, hover/selected `background: #f0f5f9` + `border-color: #0f3d5e`).
- Typography: Card question title `20px` desktop (`clamp(17px, 3vw, 20px)`), `700` weight, `line-height: 1.3`, `#0f172a`; `.quiz-option` `15px` desktop / `14px` mobile, `line-height: 1.35`, `font-weight: 500`, left-aligned.
- Motion: `transition: background-color 150ms ease, border-color 150ms ease` on `.quiz-option`; spinner rotation on `#prep-screen`; all disabled under `@media (prefers-reduced-motion: reduce)`.
- A11y: `2px solid #0f3d5e` `:focus-visible` outline (`outline-offset: 2px`) on all controls; `#0f172a` on `#f8fafc` (> 15:1) and `#475569` on `#ffffff` (> 7:1) exceed WCAG AA; no radio circle DOM clutter.
- Anti-patterns to avoid: Do not use pure black `#000000`, drop-shadow bloat, dark-mode overrides, or radio circle spans (`.funnel-option__radio`); do not alter `resultado.html` or `gracias.html` styling when editing shared `funnel.css`.
- Watch items (Coder must check): Check that `resultado.html` and `gracias.html` still render cleanly with any shared `funnel.css` changes (keep quiz-specific styles scoped to `quizPage.css`); verify desktop (`1280×720`) and mobile (`375×667`) vertical fit without overflow.

## Out-of-scope tasks
- Task 1 (Typed ES/EN Quiz Dictionary & Locale Resolver) — pure TypeScript data/state module with no direct visual surface.
