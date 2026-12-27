# Design Spec: 032-quiz-cookie-redesign

## Design Read
A crisp, light-theme bilingual B2B diagnostic funnel modeled on the uploaded `automatizado.es` reference — pairing an eyebrow pill, two-tone headline, `%` progress bar, soft card container, and white radio options — that turns hidden manual-work and leak costs into a concrete euro figure in under one minute while keeping cookie consent calm and transparent.

## Dial Values
- DESIGN_VARIANCE: 3 — Centered single-column funnel matching the uploaded `automatizado.es` light-theme reference, adapted strictly to RexiAI steel-navy tokens for zero-friction conversion.
- MOTION_INTENSITY: 2 — Subtle 150ms border/background transitions on option hover/selection and smooth progress fill; static elsewhere and strictly gated by `prefers-reduced-motion: reduce`.
- VISUAL_DENSITY: 4 — Spacious `--color-white` page canvas with one focused `--color-surface-50` question card (`max-width: 640px`) per step on `/quiz`; crisp 4-metric hero and 2×2 category grid on `/result`; compact bottom cookie banner.

## Design System / Foundation
Existing RexiAI light steel-navy B2B token system defined in `src/index.css` (custom CSS with semantic tokens, no external UI kit or CSS framework added, zero raw hex literals in new CSS).

## Global Tokens
- Font: `Geist, system-ui, -apple-system, sans-serif` (weights 400, 500, 600, 700); `Geist Mono` only where already used.
- Accent color: `#0f3d5e` (`--color-accent` deep steel-navy; hover `--color-accent-hover`, tint `--color-accent-tint`, border `--color-accent-border`).
- Neutral base: Slate/zinc scale (`--color-ink-900`, `--color-ink-700`, `--color-ink-600`, `--color-ink-500`, `--color-border-200`, `--color-surface-50`, `--color-white`).
- Corner-radius system: Soft structured radii (`--radius-sm: 6px` inputs, `--radius-md: 8px` buttons/options/metrics, `--radius-lg: 12px` cards/banner, `--radius-full: 9999px` eyebrow pill, progress bar, radio dot, pills).
- Theme: `light` (locked; no dark-mode inversion).
- Icon library: None required (CSS geometric dot and radio circle indicator, plain unicode arrow `→` / `←`).

## Design Laws

| Task | Law | Applies to | Concrete consequence | How a reviewer checks it |
|---|---|---|---|---|
| 1 | Fitts's Law | Cookie banner `"Rechazar"` / `"Aceptar"` and footer `"Preferencias de cookies"` | Both banner buttons sit side-by-side with `min-height: 44px`, identical padding (`--space-3` / `--space-6`), `font-size: var(--text-sm2)`, `font-weight: 600`, and `gap: var(--space-3)`; footer trigger inherits `.footer__link` `min-height: 44px` | Inspect computed box height, font, padding, and gap in DOM/browser at `1280px` and `390px` |
| 1 | Hick's Law | First-layer cookie banner | Exactly two equal-layer choices (`Rechazar` outline / `Aceptar` solid) plus one policy link (`/privacy`); technical breakdown stays on the second layer (`/privacy`) | Count interactive controls inside `.cookie-banner` (`<= 3`: link + 2 buttons) and confirm `href="/privacy"` in ES and EN |
| 1 | Jakob's Law | Bottom floating consent banner + bilingual footer trigger | Standard bottom-anchored cookie bar and footer `"Preferencias de cookies"` / `"Cookie preferences"` revocation button recognized by EU users | Check CSS `position: fixed; bottom: var(--space-4)` and button presence in `footer.footer` on both landing and quiz/result pages |
| 1 | Doherty Threshold | Banner decision click | `saveCookieConsent()` updates React state synchronously and unmounts the banner immediately on click (<100ms), never waiting for script load | Click `"Aceptar"` or `"Rechazar"` in browser/jsdom and verify banner disappears in same frame |
| 1 | Tesler's Law | Cookie disclosure | Legal detail (Meta Pixel processor, Vercel Web Analytics art. 6.1.f) stays in `/privacy` rather than crowding the first-layer banner | Confirm banner body matches the 2-sentence copy in `00-informal.md` and `analyticsDisclosure.ts` is untouched |
| 1 | Gestalt (Common Region) | Cookie banner container | White surface, `--color-border-200` border, `--radius-lg`, and soft shadow separate the consent bar cleanly from page content | Inspect `.cookie-banner` computed border, background, and box-shadow |
| 1 | Miller's Law | Cookie banner copy | Title (1 line) + 2-sentence body + 1 action row (3 concise visual chunks) | Read banner layout visually; confirm no dense lists or tables on first layer |
| 3 | Fitts's Law | `.quiz-option` cards, contact CTA & `ES / EN` switcher | Full-width white option cards (`min-height: 48px`, `padding: var(--space-4)`, `gap: var(--space-3)`), primary submit `min-height: 44px`, and pill `LanguageSwitcher` in `LegalPageNav` | Measure option, CTA, and switcher boxes at `1280px` and `390px` |
| 3 | Hick's Law | Question step cards | One question per screen with exactly 4 mutually exclusive white options on the soft `--color-surface-50` card | Verify `getQuizQuestions(locale)` options length = 4 and only 1 `.quiz-card` renders per step |
| 3 | Miller's Law | Quiz funnel length | 5 questions + 1 contact step (`6` progress steps total) | Confirm `TU DIAGNÓSTICO · Pregunta 1 de 5`..`5 de 5` and `<progress max={6}>` |
| 3 | Jakob's Law | Radio-circle option buttons, top `ES / EN` pill & stepper | Familiar left circular radio indicator (`.quiz-option__radio`) fills when `aria-pressed="true"`; top bar matches landing `RexiAI` + `ES / EN` pill | Inspect `.quiz-option__radio` unselected vs `.quiz-option--selected` and `LegalPageNav` |
| 3 | Goal-Gradient / Zeigarnik | Progress row with `%` readout | Thin continuous `<progress>` bar paired with `TU DIAGNÓSTICO · Pregunta {n} de 5` (left) and `{pct}%` (right: `17%`→`33%`→`50%`→`67%`→`83%`→`100%`) | Step through quiz and verify label, `value`, `max=6`, and percentage string match |
| 3 | Doherty Threshold | Option advance & live `ES ↔ EN` switch | Non-`otro` option advances synchronously (<50ms); toggling `ES ↔ EN` re-renders copy immediately while preserving step and answers | Click option and toggle `ES ↔ EN` mid-quiz; verify state persists and UI updates instantaneously |
| 3 | Tesler's Law | Custom environment input & optional phone | `entorno_otro` text field reveals only when `"Otro entorno"` / `"Other environment"` is selected; phone requirement is derived automatically from qualification | Select `m365` vs `otro`; compare qualified vs `<20` phone validation in ES and EN |
| 3 | Gestalt (Proximity, Figure-Ground & Common Region) | White page + soft card + white option cards | Two-layer surface contrast (`--color-white` page → `--color-surface-50` card → `--color-white` options) groups question content cleanly without heavy shadows | Check computed background colors on `.quiz-page`, `.quiz-card`, and `.quiz-option` |
| 4 | Von Restorff & Peak-End | First metric on `/result` (`28.800 €`) | Annual euro cost sits first in `ResultMetrics` with accent highlight (`.resultado-metric--highlight` using `--color-accent-tint` / `--color-accent-border`), bold `--color-accent` numeral | Inspect `ResultMetrics` DOM order and visual distinction on `/result` |
| 4 | Miller's Law | `/result` metrics & categories | 4 crisp metrics (`€`, `horas`, `días`, `score/100`) and 4 localized exposure categories in responsive grid | Count metric cards (4) and category cards (4) in `ResultadoQualified` |
| 4 | Fitts's Law | `/result` calendar embed | Cal.com booking iframe renders full-width inside `.resultado-card` without horizontal overflow | Check `scrollWidth <= innerWidth` on desktop (`1280px`) and mobile (`390px`) |
| 4 | Jakob's Law | Spanish euro currency formatting & bilingual chrome | Formats euros with `.` thousands separator and trailing `€` (`4.800 €`, `28.800 €`); top `ES / EN` pill and canonical English URIs (`/quiz`, `/result`, `/privacy`, `/legal`) stay consistent across both locales | Verify `formatEuroAmount` unit tests, anchor `href`s, and toggle `ES ↔ EN` on `/result` |
| 4 | Hick's Law | Qualified `/result` flow | Linear vertical stack: verdict + 4 metrics → 4 categories → optional VSL → Cal.com booking | Confirm no competing secondary CTA buttons above the calendar embed |
| 4 | Doherty Threshold | `/result` load & language toggle | Reads precomputed result synchronously from `localStorage.diag_result` and re-derives localized category copy synchronously on `ES ↔ EN` switch | Verify `28.800 €`, `576`, `72`, and 4 localized categories render without reload/spinner |
| 4 | Tesler's Law | Impact formula transparency | Displays formula breakdown (`~{w} h/sem × 48 semanas × 50 €/h` / `~{w} h/week × 48 weeks × 50 €/h`) under the euro figure | Read metric label text in ES and EN on `/result` |
| 4 | Gestalt (Proximity) | Hours & workdays pair | Adjacent `576` and `72` metric tiles sit side-by-side inside the same grid with matching neutral surface | Inspect `ResultMetrics` grid layout at `1280px` and `390px` |

**Deliberate violations** (reason + compensating control):
- **Cookie banner fill contrast (`Rechazar` outline vs `Aceptar` solid accent):** Explicitly confirmed by the human reviewer to align with RexiAI's primary/secondary button hierarchy — compensated by placing both buttons side-by-side on the first layer with identical `min-height: 44px`, padding, font size, font weight, and clear `--color-accent-border` + `--color-accent` outline styling.

**Judged inapplicable for this spec** (so omissions are visible):
- **Serial Position** — The 5 quiz questions follow a logical qualification progression rather than a free-recall menu.
- **Parkinson's / Flow** — No countdown timers, blocking modals, or interruptive animations exist inside the 1-minute quiz.
- **Aesthetic-Usability** — Referenced only as hygiene; never used to excuse missing touch targets, heading hierarchy, or consent parity.
- **Choice Overload** — Only 4 options per question and 2 cookie actions; already governed by Hick's Law.
- **Pareto / Occam** — Scope is already constrained to 5 questions, 4 clean metrics, and existing i18n context.

## Per-Task Directives

### Task 1: Banner de cookies (ES/EN) y revocación bilingüe desde el pie de página
- Layout: Fixed bottom centered bar (`max-width: 720px`, `right/bottom/left: var(--space-4)`) with vertical stack: title, body with inline privacy link, right-aligned wrapping action row (`.cookie-banner__actions`). Footer revocation sits inline alongside legal links on both `Footer` and `QuizFooter`.
- Components: `CookieConsentBanner` (`<aside role="region">`), `ConsentBannerActions` (outline reject + solid accept `<button type="button">`), `.footer__link--btn` button inside `Footer` and `QuizFooter` (both reading `useI18n()`).
- Typography: Title `--text-base` / `600` / `--color-ink-900`; body `--text-sm` / `400` / `--color-ink-600`; buttons `--text-sm2` / `600`.
- Motion: Static (immediate mount/unmount on consent change).
- A11y: `role="region"` with localized `aria-label`; `min-height: 44px` on both banner buttons and footer buttons; inherits global `:focus-visible` `2px solid var(--color-accent)` outline; light theme contrast `>= 4.5:1`.
- Anti-patterns to avoid: Hiding `"Rechazar"` behind a second layer or styling it as a muted text link; introducing raw hex literals in `CookieConsentBanner.css`; changing `a.footer__link` count in `Footer.tsx` (keep 2 `<a>` + 1 `<button>`).
- Watch items (Coder must check): Ensure `CookieConsentBanner.css` stays free of raw `#...` hex literals (use `rgba(...)` or `color-mix(...)`); ensure `analyticsDisclosure.ts` stays dash-free (`–`/`—`); verify `QuizFooter` and `CookieConsentBanner` keep canonical English `href`s (`/privacy`, `/legal`) in both `es` and `en` locales while translating visible labels.

### Task 3: Rediseño visual bilingüe de `/quiz` basado en la captura de referencia de `automatizado.es`
- Layout: White page (`.quiz-page`, `background: var(--color-white)`), `LegalPageNav` top bar (`showLanguageSwitcher={true}`), centered single-column funnel (`.quiz-main`, `max-width: 640px`, responsive padding on `<= 640px`). Sequence on question steps:
  1. Centered `.quiz-header`: `.quiz-eyebrow-pill` (border `--color-border-200`, pill radius, small circular `--color-accent` dot + uppercase text) → two-tone `<h1>` (`--color-ink-600` opening clause + `--color-ink-900` weight `700` closing clause) → `.quiz-header__subtitle`.
  2. `.quiz-progress`: `.quiz-progress__top` flex `space-between` row (left label + right `%` readout) over thin continuous `<progress>` bar.
  3. Soft `.quiz-card` (`background: var(--color-surface-50)`, `border: 1px solid var(--color-border-200)`, `border-radius: var(--radius-lg)`).
  Inside `.quiz-card`: `<h2>` question title, subtitle, vertical stack of white `.quiz-option` cards (`background: var(--color-white)`, left circular `.quiz-option__radio` + inner dot when active), conditional `.quiz-custom-env`, back button.
  On contact step: omit `.quiz-header`, keep `.quiz-progress` (`100%`), render single `<h1>` (`¿A dónde te mandamos el informe?` / `Where should we send your report?`), form fields, `Ver mi informe →` / `See my report →`, and RGPD notice.
- Components: `LegalPageNav` (with `LanguageSwitcher`), `QuizHeader` (inline in `Quiz.tsx`), `QuizQuestionStep`, `QuizContactForm`, `QuizContactFields`, `QuizPhoneField`, `QuizRolField`.
- Typography: `.quiz-eyebrow-pill` `--text-xs` / `600` / `letter-spacing: 0.05em` / uppercase; `.quiz-header__title` `clamp(1.625rem, 4vw, 2.25rem)` / `line-height: 1.2` / `letter-spacing: -0.02em` (first span `font-weight: 500; color: var(--color-ink-600)`, second span `font-weight: 700; color: var(--color-ink-900)`); `.quiz-header__subtitle` `--text-sm2` / `--color-ink-600`; `.quiz-progress__label` & `.quiz-progress__pct` `--text-xs` / `600`; card `<h2>` `--text-xl` / `600`; option `--text-base` / `500`.
- Motion: 150ms `ease` border-color and background-color transitions on `.quiz-option`, respected by global `@media (prefers-reduced-motion: reduce)` in `controls-motion.css`.
- A11y: Exactly one `<h1>` per step; `aria-pressed` on each `.quiz-option`; `.quiz-option__radio` `aria-hidden="true"`; localized `aria-label` on international phone prefix select; `min-height: 48px` on options and `44px` on buttons/inputs; check horizontal overflow at `390px`.
- Anti-patterns to avoid: Replicating `automatizado.es` dark/brand hex colors instead of `src/index.css` tokens; keeping `showLanguageSwitcher={false}` on `/quiz`; losing quiz step or typed answers on `ES ↔ EN` toggle; nesting two `<h1>` elements on question steps.
- Watch items (Coder must check): Check long ES/EN eyebrow pill text wraps neatly inside `390px` mobile width without overflowing; keep `.quiz-option__radio` `flex-shrink: 0` so multi-line option labels never squash the circle; check `LanguageSwitcher` `.lang-btn` touch target and focus ring on narrow screens.

### Task 4: Helper de importe en euros y `/result` 100 % bilingüe
- Layout: Existing `.resultado-stack` (`max-width: 920px`) with `LegalPageNav` (`showLanguageSwitcher={true}`). Inside `.resultado-hero`, `ResultMetrics` uses a responsive CSS grid (`repeat(auto-fit, minmax(180px, 1fr))`) with 4 tiles: highlighted euro cost (`.resultado-metric--highlight`, `--color-accent-tint` + `--color-accent-border`), annual hours, equivalent workdays, and exposure score.
- Components: `formatEuroAmount` (`src/domain/quizFormat.ts`), `Resultado` (`useI18n()` + `LegalPageNav`), `ResultadoQualified`, `ResultadoNotQualified`, `ResultadoFollowUpForm`.
- Typography: Metric values `--text-3xl` / `700` / `--color-accent` (`font-variant-numeric: tabular-nums`); labels `--text-sm` / `--color-ink-600`.
- Motion: Static.
- A11y: Contrast `>= 4.5:1` on `--color-accent` over `--color-accent-tint`; localized iframe `title` on Cal.com and optional VSL; localized `role="status"` and `role="alert"` messages on follow-up form.
- Anti-patterns to avoid: Hardcoding `12 h/sem` in euro/hours labels instead of computing from `result.horasAnuales / 48`; omitting `.` thousands separator on 4-digit euro values (`4800 €`); serving stale Spanish category strings when `locale === 'en'`; introducing raw hex colors in `Resultado.css`.
- Watch items (Coder must check): Verify `28.800 €` fits on one line in `.resultado-metric` at `1280px` and `390px`; verify `ResultadoQualified` re-computes localized category titles/summaries when `locale` toggles without mutating `localStorage.diag_result`.

## Out-of-scope tasks
- **Task 2 (`src/domain/quizTypes.ts`, `quizQuestionsDataA.ts`, `quizQuestionsDataB.ts`, `quizQuestions.ts`, `quizScoring.ts`, `quizScoringFactors.ts`, `quizScoringReport.ts`, `quizCategoryCopy.ts`, `quizValidation.ts`, `quizSubmission.ts`, `api/_lib/quiz/quizEmailBody.ts`)**: Pure domain/scoring/validation/email logic with no visual surface.
- **Task 5 (`src/__tests__/*`, `tests/e2e/quiz-and-cookies.e2e.ts`)**: Automated unit, integration, and CDP E2E tests with no visual surface.
