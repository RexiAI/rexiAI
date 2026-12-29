# Design Spec: migracion-template-ia-founders

## Design Read
A three-screen B2B funnel (five-tap diagnostic → agenda → thanks) that inherits the IA Founders Accelerator template structure and dresses it in RexiAI's brand: every screen asks for one decision and the visitor always knows how much is left.

## Dial Values
- DESIGN_VARIANCE: 3 — structure, order and components are fixed by the template; only copy, brand tokens and the consent notice change.
- MOTION_INTENSITY: 2 — only the template's CSS transitions (question swap, preparation spinner, progress bar), all cancellable under `prefers-reduced-motion`.
- VISUAL_DENSITY: 3 — one question or one form per screen, one card per view, no columns and no tables.

## Design System / Foundation
No component library: static HTML plus per-page CSS, with RexiAI's `src/index.css` tokens mapped onto the template's `:root` variables (`--accent`, `--accent-dark`, `--accent-rgb`, `--bg`, `--card`, `--text`, `--muted`, `--line`, `--error`). The three HTML files are Vite entries and their logic lives in `src/funnel/*.ts`.

## Global Tokens
- Font: `Geist, system-ui, -apple-system, sans-serif` (the repo's `--font-sans`; no Google Fonts)
- Accent color: `#0f3d5e` (RexiAI steel navy; `--accent-dark: #0a2a42`, `--accent-rgb: 15,61,94`)
- Neutral base: slate/zinc — ink `#0f172a`, muted `#64748b`, surface `#f8fafc`, card `#ffffff`, line `#e2e8f0`
- Corner-radius system: soft — cards 12px, controls 8px, chips and pills 9999px
- Theme: light (locked, as today's `:root`)
- Icon library: none — only the template's inline SVG illustrations and CSS shapes

## Design Laws

| Task | Law | Applies to | Concrete consequence | How a reviewer checks it |
|---|---|---|---|---|
| 4 | Fitts's | options, submit button, back button | full-width options with ≥ 44px height; submit button 100% wide with 16px vertical padding | measure at 375×548 in the inspector |
| 4 | Hick's | question screen and form | one question with 4-5 options per screen; the form shows 4 fields on a single screen | count visible controls per screen |
| 3, 4 | Miller's | progress and preparation | progress reads «n de 5»; the wait shows 3 numbered steps | read `#progress-text` and `#pasos` in the DOM |
| 5 | Jakob's | `/resultado` | copies the template convention: figure, persona, calendar, plan B in that order | read the section order in `resultado.html` |
| 4, 5 | Doherty Threshold | submit and calendar load | «Preparando tu informe» appears on submit before any network call; plan B appears at 12 s if the calendar does not load | throttle the network and time it |
| 4 | Tesler's | figure computation | the system derives hours and cost from the answers; the visitor only picks options | confirm no screen asks the visitor to compute |

**Deliberate violations** (reason + compensating control):
- None.

**Judged inapplicable for this spec** (so omissions are visible):
- Von Restorff — the accent paints one element per screen (button or selected option) by template construction; no competing accents exist.
- Zeigarnik / Goal-Gradient — five short steps with a visible progress bar need no extra mechanism.
- Peak-End — the flow ends on a single message (`/gracias`); there is no decision left to design there beyond copy clarity.

## Per-Task Directives

### Task 2: Runtime compartido del embudo
- Layout: consent notice pinned to the bottom, one line of copy and two buttons.
- Components: `dialog` / `div role="dialog"` with two buttons; no library.
- Typography: `--font-sans`, 13-14px; buttons 14px weight 600.
- Motion: static (no custom transitions).
- A11y: `role="dialog"`, `aria-live="polite"`, buttons with visible names, visible focus `outline: 3px solid rgba(var(--accent-rgb), .35)`; text and buttons at ≥ 4.5:1 contrast.
- Anti-patterns to avoid: loading `fbevents.js` before consent; duplicating the attribution logic that already lives in `src/domain/`.
- Watch items (Coder must check): `window.__eventos` on localhost; the notice must not cover the submit button at 375×548.

### Task 3: Preguntas, puntuación y payload del quiz
- Layout: no visual surface (pure modules).
- Components: pure functions `calcular`, `applyScoreCaps`, `isQualified`, `buildQuizPayload`, `buildNoEncajaPayload`.
- Typography: n/a.
- Motion: n/a.
- A11y: n/a.
- Anti-patterns to avoid: losing today's field names; returning labels where the contract expects keys.
- Watch items (Coder must check): `parseQuizSubmit` must still accept the payload without touching `api/`.

### Task 4: Página `quiz.html`
- Layout: single centred card (max 620px): eyebrow + title + subtitle header, progress bar, card with question and stacked options; at ≤600px the illustration hides and the header compacts so question and options fit 375×548.
- Components: card with 1px `--line` border and 12px radius, options with a selection radio, inline field errors, exit screen, preparation screen with spinner and three steps.
- Typography: title `clamp(21px, 5vw, 38px)` weight 700; question `clamp(17px, 3vw, 22px)`; options 14-15px; fields 16px (avoids iOS zoom).
- Motion: 180ms opacity transition on question change, 0.9s linear preparation spinner, 400ms progress bar; `@media (prefers-reduced-motion: reduce)` cancels the illustration animations and stops the spinner from spinning.
- A11y: `aria-label` on every field, errors announced via `aria-invalid`, focus moves to the first invalid field, visible focus on options and buttons, ≥ 4.5:1 contrast, touch targets ≥ 44px.
- Anti-patterns to avoid: showing more than one question at a time; asking for `rol`; loading Google Fonts or `intl-tel-input`; navigating before 4.5 s.
- Watch items (Coder must check): 375×548 with the keyboard open; a double tap must neither skip a question nor send twice; the exit screen must hide the progress bar.

### Task 5: Página `resultado.html`
- Layout: 720px container: eyebrow, first-name headline, figure line, persona card (78-92px avatar, name, role, sentence, duration and format chips), `#agenda` embed block, footnote; the «no compensa» variant has no calendar.
- Components: persona card with initials when there is no photo; Cal.com embed/iframe; plan B notice with a button; textarea and button.
- Typography: headline `clamp(23px, 4.5vw, 31px)` weight 700; body 13.5-15px; the figure in a `strong` of `--text`.
- Motion: static, except the 600ms navigation after `AgendaReservada`.
- A11y: the embed has a `title`; the plan B notice is an accessible link; ≥ 4.5:1 contrast; visible focus.
- Anti-patterns to avoid: adding a video, long report, prices or a second call to action; showing the calendar to a visitor who does not qualify.
- Watch items (Coder must check): the embed receives `name`, `email` and `attendeePhoneNumber`; the no-encaja branch never fires `VeCalendario`.

### Task 6: Página `gracias.html`
- Layout: top notice banner + centred headline + short paragraph + optional appointment block + email reminder pill.
- Components: banner, heading, appointment block, pill.
- Typography: headline `clamp(25px, 5vw, 34px)`; body 15-16px.
- Motion: static.
- A11y: banner contrast (white on `--error`), single `h1`.
- Anti-patterns to avoid: video, form, booking links or second calls to action.
- Watch items (Coder must check): the date only renders when it is in the future.

## Out-of-scope tasks
- Task 1 (inventario and backup in `anteriores/`): no visual surface.
- Task 7 (routes, build and retirement of the React funnel): no new visual surface.
- Task 8 (local walkthrough evidence and handoff list): documentation.
