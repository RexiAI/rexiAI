# 040-english-funnel-urls

> Spec pipeline archive. Original source: `specs/040-english-funnel-urls/` (deleted by this script).
> Archived: 2027-01-02

## Original ask

# 040 — English funnel URLs and filenames (`/result`, `/thank-you`)

Rename all remaining Spanish funnel routes and filenames to clean, consistent English names while keeping backward-compatible 301 redirects so existing bookmarks, Meta Ads links, and Cal.com redirects never break:

1. **HTML entrypoints & public URLs**:
   - Rename `resultado.html` → `result.html` (served at `/result`).
   - Rename `gracias.html` → `thank-you.html` (served at `/thank-you`).
   - Update `vite.config.ts` (`rollupOptions.input`) and `src/funnel/routes.ts` to map `/result` → `/result.html` and `/thank-you` → `/thank-you.html` (keep dev middleware compatibility for `/resultado` and `/gracias` if needed).
   - Update `vercel.json` redirects: permanent 301 redirects from `/resultado` → `/result` and `/gracias` → `/thank-you` (removing the old `/result` → `/resultado` redirect).
   - Update internal redirects/links in the funnel (`src/funnel/quizPageSubmit.ts`, `src/funnel/quizFlow.ts`, `src/funnel/resultPage.ts`, `src/funnel/thankYouPage.ts`, etc.) to navigate to `/result` and `/thank-you`.
2. **Funnel source filenames & exported symbols (`src/funnel/`)**:
   - `resultadoContent.ts` (or `resultadoCopy.ts`) → `resultContent.ts` (`RESULT_CONTENT`, `PERSONA`, `firstName`, `levelLabel`)
   - `resultadoInsights.ts` → `resultInsights.ts`
   - `resultadoNoEncaja.ts` → `resultDisqualified.ts`
   - `resultadoPage.ts` → `resultPage.ts`
   - `resultadoPage.css` → `resultPage.css`
   - `resultadoPageView.ts` → `resultPageView.ts`
   - `graciasPage.ts` → `thankYouPage.ts`
   - `graciasPage.css` → `thankYouPage.css`
3. **Preserve behavior & tracking**:
   - Keep all Meta Pixel events (`VeAgenda`, `VeCalendario`, `ResultadoSinFecha`, `ResultadoNoEncaja`, `PageView`) and Cal.com embed behavior unchanged.
   - Update all affected unit/acceptance/E2E tests so the full test suite, lint, build, and design-principles checks pass cleanly.

## Tasks

# 040 — English funnel URLs and filenames (`/result`, `/thank-you`)

Design: skipped (no UI surface)

## Tasks

### 1. Rename HTML entrypoints, Vite build inputs, dev/preview routes, and Vercel 301 redirects
Rename the static funnel HTML entrypoints to English, update Vite multi-page inputs and dev/preview routing, and configure permanent 301 redirects from the legacy Spanish URLs in Vercel.

**Acceptance criteria:**
- `result.html` exists at the repository root and loads `<script type="module" src="/src/funnel/resultPage.ts"></script>`; `resultado.html` is removed.
- `thank-you.html` exists at the repository root and loads `<script type="module" src="/src/funnel/thankYouPage.ts"></script>`; `gracias.html` is removed.
- Both HTML entrypoints preserve existing `<html lang="es">`, `<meta name="robots" content="noindex" />`, DOM element IDs, CSS classes, and Spanish user-facing copy unchanged.
- `vite.config.ts` `build.rollupOptions.input` declares `result: 'result.html'` and `thankYou: 'thank-you.html'` (removing `resultado` and `gracias` keys), and `vite build` emits `dist/index.html`, `dist/quiz.html`, `dist/result.html`, and `dist/thank-you.html` (and does not emit `dist/resultado.html` or `dist/gracias.html`).
- `src/funnel/routes.ts` maps `/result` → `/result.html`, `/thank-you` → `/thank-you.html`, `/resultado` → `/result.html`, and `/gracias` → `/thank-you.html` in `resolveFunnelRoute` and `resolveFunnelRequestUrl`, preserving trailing-slash stripping, query-string forwarding, and existing `/quiz`, `/privacy`, `/privacidad`, `/legal`, `/aviso-legal` mappings.
- `vercel.json` `redirects` contains `{ "source": "/resultado", "destination": "/result", "permanent": true }` and `{ "source": "/gracias", "destination": "/thank-you", "permanent": true }`, and removes the old `/result` → `/resultado` redirect while keeping `cleanUrls: true`, `trailingSlash: false`, all `headers`, and all `rewrites` unchanged.

**Acceptance scenarios:** `specs/040-english-funnel-urls/20-acceptance/AC-040-01-entrypoints-routing-redirects.md`

---

### 2. Rename `src/funnel/` source modules, stylesheets, and exported symbols to English
Rename the remaining Spanish-named TypeScript and CSS files under `src/funnel/` and align their exported symbols to consistent English names while keeping all runtime behavior identical.

**Acceptance criteria:**
- The following 8 files are renamed and the old Spanish-named files are removed:
  - `src/funnel/resultadoContent.ts` → `src/funnel/resultContent.ts`
  - `src/funnel/resultadoInsights.ts` → `src/funnel/resultInsights.ts`
  - `src/funnel/resultadoNoEncaja.ts` → `src/funnel/resultDisqualified.ts`
  - `src/funnel/resultadoPage.ts` → `src/funnel/resultPage.ts`
  - `src/funnel/resultadoPage.css` → `src/funnel/resultPage.css`
  - `src/funnel/resultadoPageView.ts` → `src/funnel/resultPageView.ts`
  - `src/funnel/graciasPage.ts` → `src/funnel/thankYouPage.ts`
  - `src/funnel/graciasPage.css` → `src/funnel/thankYouPage.css`
- Exported symbols match English naming:
  - `src/funnel/resultContent.ts` exports `RESULT_CONTENT`, `PERSONA`, `firstName`, and `levelLabel`.
  - `src/funnel/resultInsights.ts` exports `DiagnosticPointId`, `DiagnosticPoint`, and `buildDiagnosticPoints`.
  - `src/funnel/resultDisqualified.ts` exports `DisqualifiedOptions` and `initDisqualifiedForm`.
  - `src/funnel/resultPage.ts` exports `ResultPageOptions` and `initResultPage`.
  - `src/funnel/resultPageView.ts` exports `ResultView`, `showResultViews`, `hideResultPage`, `renderPersonaAvatar`, `renderQualifiedContent`, `showPlanBNotice`, and `hidePlanBNotice`.
  - `src/funnel/thankYouPage.ts` exports `initThankYouPage`.
- All intra-funnel imports (`src/funnel/*.ts`) resolve exclusively to the renamed English module and stylesheet paths, and `tsc -b` succeeds with zero errors.
- All Meta Pixel events (`VeAgenda`, `VeCalendario`, `ResultadoSinFecha`, `ResultadoNoEncaja`, `VeGracias`, `AgendaPlanB`, `AgendaReservada`, `PageView`), Cal.com embed & geo-routing, Plan B fallback, disqualified webhook submission, and WhatsApp thank-you appointment rendering remain functionally unchanged.

**Acceptance scenarios:** `specs/040-english-funnel-urls/20-acceptance/AC-040-02-funnel-modules-symbols.md`

---

### 3. Update internal funnel navigation targets to `/result` and `/thank-you`
Switch all internal funnel redirects from the legacy Spanish URLs to the canonical English URLs.

**Acceptance criteria:**
- `src/funnel/quizPage.ts` invokes `ctx.navigate('/result')` (instead of `'/resultado'`) after `ESPERA_INFORME_MS` on valid quiz submission.
- `src/funnel/resultPage.ts` invokes `navigate('/thank-you')` (instead of `'/gracias'`) after `BOOKING_NAVIGATION_MS` when `onBooking` fires.
- `src/funnel/resultPage.ts` still invokes `navigate('/quiz')` when `readFunnelResult()` returns `null`.
- No file under `src/funnel/` calls `navigate('/resultado')` or `navigate('/gracias')`.

**Acceptance scenarios:** `specs/040-english-funnel-urls/20-acceptance/AC-040-03-internal-navigation.md`

---

### 4. Update unit, acceptance, E2E tests, and funnel documentation
Update all affected test suites, E2E journeys, and funnel URL references so the entire verification suite passes cleanly with the new English URLs and filenames.

**Acceptance criteria:**
- All affected Vitest test files under `src/__tests__/` import from the renamed `src/funnel/` modules/symbols, load `result.html` / `thank-you.html`, and assert `/result`, `/thank-you`, `vercel.json` 301 redirects, `vite.config.ts` inputs, and `src/funnel/routes.ts` mappings cleanly.
- `tests/e2e/geo-routing-and-legal.e2e.ts` waits for and asserts `/result` navigation (instead of `/resultado`).
- Funnel URL documentation checked by existing tests (`README.md`, `docs/migracion-quiz/02-cal-com-y-make.md`) reflects `/result` and `/thank-you` as canonical URLs.
- New acceptance tests trace every `AC-040-01`…`AC-040-15` scenario ID.
- `npm test -- --run`, `npm run lint`, `npm run build`, and `.standards/scripts/check-code-principles.sh` all pass with zero errors.

**Acceptance scenarios:** `specs/040-english-funnel-urls/20-acceptance/AC-040-04-tests-e2e-tracking.md`

## Acceptance scenarios

## AC-040-01 — English HTML entrypoints exist and load English funnel scripts
## AC-040-02 — Vite build emits English funnel HTML files
## AC-040-03 — Dev/preview route resolver maps canonical English and legacy Spanish funnel URLs
## AC-040-04 — Vercel config defines permanent 301 redirects from legacy Spanish routes to English routes
## AC-040-05 — Vercel cleanUrls, security headers, and rewrites remain intact
## AC-040-06 — All 8 renamed English funnel files exist and legacy Spanish files are removed
## AC-040-07 — `resultContent.ts` exports `RESULT_CONTENT`, `PERSONA`, `firstName`, and `levelLabel`
## AC-040-08 — `resultPage.ts`, `resultPageView.ts`, `resultDisqualified.ts`, and `thankYouPage.ts` export English APIs
## AC-040-09 — Meta Pixel events and Cal.com embed behavior remain unchanged after rename
## AC-040-10 — Quiz submission navigates to `/result`
## AC-040-11 — Cal.com booking completion navigates to `/thank-you`
## AC-040-12 — Missing stored result on `/result` still redirects to `/quiz` and no legacy navigate calls remain
## AC-040-13 — E2E geo-routing script verifies `/result` navigation
## AC-040-14 — Funnel documentation reflects canonical English URLs
## AC-040-15 — Full test suite, lint, build, and design-principles checks pass

## Verification

# Verification — 040-english-funnel-urls

Verdict: PASS

## Finding: no unaccounted behavior
No unaccounted behavior observed across the diff against `origin/main`: changes are strictly scoped to renaming the two static HTML entrypoints (`result.html`, `thank-you.html`), updating Vite inputs and `src/funnel/routes.ts`, configuring Vercel 301 redirects (`/resultado` → `/result`, `/gracias` → `/thank-you`), renaming the 8 `src/funnel/` modules/stylesheets and their exported symbols to English, updating internal navigation targets (`/result`, `/thank-you`), and updating tests, E2E script, and funnel URL documentation.

## Evidence: scenario traceability

command: .standards/scripts/check-scenario-traceability.sh
exit: 0
at: 2027-01-01T23:28:08Z

Scenario IDs found: 203 live, 596 archived
PASS AC-040-01 — traced to a test
PASS AC-040-02 — traced to a test
PASS AC-040-03 — traced to a test
PASS AC-040-04 — traced to a test
PASS AC-040-05 — traced to a test
PASS AC-040-06 — traced to a test
PASS AC-040-07 — traced to a test
PASS AC-040-08 — traced to a test
PASS AC-040-09 — traced to a test
PASS AC-040-10 — traced to a test
PASS AC-040-11 — traced to a test
PASS AC-040-12 — traced to a test
PASS AC-040-13 — traced to a test
PASS AC-040-14 — traced to a test
PASS AC-040-15 — traced to a test
✔ Scenario traceability check: every scenario traced, every reference resolves.

## Evidence: full test suite

command: npm test -- --run
exit: 0
at: 2027-01-01T23:29:14Z

warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
SUMMARY: mode=run exit=0 signal=1 log_lines=387 log=/tmp/pipeline/040-english-funnel-urls-builder-full-test-suite.log
full log: §Raw log: full test suite

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2027-01-01T23:29:23Z

> rexiai-website@0.0.0 lint
> eslint .

✖ 15 problems (0 errors, 15 warnings)
  0 errors and 6 warnings potentially fixable with the `--fix` option.

## Evidence: design-principles gate

command: .standards/scripts/check-code-principles.sh -BaseRef origin/main
exit: 0
at: 2027-01-01T23:28:29Z

Checking design principles in: . (tier: production)

--- DRY ---

--- YAGNI ---

--- SOLID ---
WARN SRP: pre-existing god file did not grow (node) — ./src/funnel/quizPage.ts: 152 lines, 7 methods (split when next touched)
PASS SOLID-SRP (css): no oversized files
PASS SOLID-OCP (node): no large type-dispatch chains
PASS SOLID-LSP (node): no heavy instanceof dispatch
PASS SOLID-ISP (node): no fat interfaces
PASS SOLID-DIP (java): no domain→infrastructure imports
PASS SOLID-DIP (go): no domain→infrastructure imports
PASS SOLID-DIP (node): no domain→infrastructure imports
PASS SOLID-DIP (python): no domain→infrastructure imports
PASS SOLID-DIP (rust): no domain→infrastructure imports

--- Component-per-file ---
PASS Component-per-file: no violations

--- Property tests ---
PASS Property tests (node): fast-check in use

--- Comments ---

--- Naming ---

--- Null discipline ---
WARN Null-discipline: return null (./src/funnel/quizPage.ts:49)
WARN Null-discipline: return null (./src/funnel/routes.ts:22)

---------------------------------------------
✔ Design-principles check: 0 FAIL(s), 3 WARN(s).
  WARNs are review hints — verify each before merging.

## Evidence: scenario-to-behavior spot check

command: npm run build && ls -la dist/index.html dist/quiz.html dist/result.html dist/thank-you.html && test ! -e dist/resultado.html && test ! -e dist/gracias.html
exit: 0
at: 2027-01-01T23:28:40Z

> rexiai-website@0.0.0 build
> tsc -b && vite build

vite v8.4.4 building client environment for production...
✓ 137 modules transformed.
dist/thank-you.html                      1.64 kB │ gzip:  0.68 kB
dist/index.html                          2.76 kB │ gzip:  0.84 kB
dist/result.html                         4.71 kB │ gzip:  1.43 kB
dist/quiz.html                           7.59 kB │ gzip:  2.02 kB
✓ built in 211ms
-rw-r--r-- 1 dbueno dbueno 2766 Jan  2 00:28 dist/index.html
-rw-r--r-- 1 dbueno dbueno 7595 Jan  2 00:28 dist/quiz.html
-rw-r--r-- 1 dbueno dbueno 4719 Jan  2 00:28 dist/result.html
-rw-r--r-- 1 dbueno dbueno 1645 Jan  2 00:28 dist/thank-you.html

## Raw log: full test suite

command: npm test -- --run
exit: 0
at: 2027-01-01T23:29:14Z


> rexiai-website@0.0.0 test
> vitest run --exclude '.standards/**' --run


 RUN  v5.1.2 /home/dbueno/projects/rexiAI

 ✓ src/__tests__/AC-040-03-navigation-and-docs.test.ts (6 tests) 225ms
 ✓ src/__tests__/AC-019-services.test.ts (5 tests) 868ms
   ✓ AC-019 services (5)
     ✓ AC-019-09: the section carries two integrated B2B capabilities plus two Before/After cases 380ms
 ✓ src/__tests__/AC-031-03-login-logout.test.ts (9 tests) 788ms
 ✓ src/__tests__/AC-024-hero-services.test.ts (6 tests) 1006ms
   ✓ AC-024-03 & AC-024-04: Hero and Services B2B rebrand (6)
     ✓ AC-024-08: Spanish Hero renders B2B DLP & Secure Automation positioning 364ms
 ✓ src/__tests__/AC-019-locale-default.test.ts (5 tests) 1092ms
   ✓ AC-019 default locale (5)
     ✓ AC-019-01: a first-time visitor gets Spanish 551ms
 ✓ src/__tests__/AC-024-pricing-proof.test.ts (6 tests) 1097ms
   ✓ AC-024-05 & AC-024-06: Pricing and Proof B2B rebrand (6)
     ✓ AC-024-14: Pricing renders 2 closed-scope B2B cards with euro figures in both locales 446ms
 ✓ src/__tests__/AC-024-about-booking-faq.test.ts (6 tests) 1114ms
   ✓ AC-024-07 & AC-024-08: About, Contact, BookingSection, and FAQ B2B rebrand (6)
     ✓ AC-024-20: About renders Daniel Bueno sober senior B2B profile 473ms
 ✓ src/__tests__/AC-020-hero.test.ts (6 tests) 1105ms
   ✓ AC-020 hero (6)
     ✓ AC-020-01: the eyebrow is exact in both locales 461ms
 ✓ src/__tests__/AC-022-landing-copy.test.ts (19 tests) 1252ms
   ✓ AC-022 landing copy (19)
     ✓ AC-022-01-01: label and text are separate boxes in each cell 369ms
 ✓ src/__tests__/AC-035-04-quiz-page.test.ts (8 tests) 675ms
 ✓ src/__tests__/AC-030-03-quiz-ui.test.ts (5 tests) 1061ms
   ✓ AC-030 Task 3 — Quiz UI (/quiz) & n8n webhook submission (5)
     ✓ AC-030-12: InitiateCheckout fires once only when marketing consent is accepted, and never without consent 308ms
     ✓ AC-030-14: phone field is required when qualified and optional when not qualified (<20 empleados) 369ms
stderr | src/__tests__/quiz-ui-coverage.test.ts > quiz submission and UI flow coverage > clears validation on contact change, prevents default submit and handles submitting state
An update to Quiz inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-031-01-password-hash.test.ts (7 tests) 673ms
 ✓ src/__tests__/AC-020-services.test.ts (3 tests) 692ms
   ✓ AC-020 services (3)
     ✓ AC-020-07: exactly two integrated B2B capability cards 432ms
 ✓ src/__tests__/quiz-ui-coverage.test.ts (5 tests) 662ms
   ✓ quiz submission and UI flow coverage (5)
     ✓ covers quiz flow initial state, custom environment, back, validation reset and submitting state 303ms
     ✓ clears validation on contact change, prevents default submit and handles submitting state 314ms
 ✓ src/__tests__/AC-026-customer-centric-responsive-landing.test.ts (15 tests) 722ms
   ✓ AC-026 customer-centric responsive landing (15)
     ✓ AC-026-02: credentials remain as supporting proof after the CTAs 371ms
 ✓ src/__tests__/AC-030-04-result-page.test.ts (5 tests) 714ms
stderr | src/__tests__/AC-023-legal-notice.test.ts > footer > AC-023-04-01 landing footer
An update to Hero inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-020-about.test.ts (3 tests) 647ms
   ✓ AC-020 about (3)
     ✓ AC-020-16: About states Spain remote/on-site delivery and no Miami 352ms
 ✓ src/__tests__/AC-023-legal-notice.test.ts (12 tests) 752ms
 ✓ src/__tests__/AC-019-page-assembly.test.ts (4 tests) 643ms
stderr | src/__tests__/AC-001-i18n.test.tsx > AC-001 > AC-001-01: Default language is Spanish for a first-time visitor
An update to Hero inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-019-proof.test.ts (4 tests) 588ms
   ✓ AC-019 proof (4)
     ✓ AC-019-11: the verifiable authority pillars render in English without hype or logos 301ms
 ✓ src/__tests__/AC-019-hero.test.ts (4 tests) 657ms
   ✓ AC-019 hero (4)
     ✓ AC-019-04: the hero states the B2B offer in both locales 360ms
 ✓ src/__tests__/landing-020-units.test.ts (5 tests) 667ms
   ✓ landing 020 units (5)
     ✓ the hero exposes exactly two actions and one h1 375ms
 ✓ src/__tests__/AC-019-free-banner-removed.test.ts (5 tests) 650ms
   ✓ AC-019 free banner removal (5)
     ✓ AC-019-07: free mode renders no banner and nothing saying FREE 351ms
stderr | src/__tests__/AC-002-landing-content.test.tsx > AC-002 > AC-002-03: Contact CTA is a mailto link
An update to Hero inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-028-remove-technical-remediation.test.ts (8 tests) 714ms
   ✓ AC-028 remove technical remediation example (8)
     ✓ AC-028-05: ES landing renders two example rows in order 333ms
 ✓ src/__tests__/AC-001-i18n.test.tsx (5 tests) 756ms
   ✓ AC-001 (5)
     ✓ AC-001-01: Default language is Spanish for a first-time visitor 358ms
 ✓ src/__tests__/AC-002-landing-content.test.tsx (4 tests) 648ms
   ✓ AC-002 (4)
     ✓ AC-002-01: Hero displays localized catchphrase 358ms
 ✓ src/__tests__/AC-020-faq.test.ts (2 tests) 602ms
   ✓ AC-020 FAQ (2)
     ✓ AC-020-19: exactly five B2B Q/A pairs in both locales 395ms
 ✓ src/__tests__/AC-020-proof.test.ts (2 tests) 555ms
   ✓ AC-020 proof (2)
     ✓ AC-020-10: engineering-standards and tax-advisor repos removed 354ms
 ✓ src/__tests__/AC-032-resultado-i18n.test.ts (5 tests) 595ms
 ✓ src/__tests__/AC-038-01-booking-copy.test.ts (3 tests) 569ms
   ✓ AC-038-01: Align #booking CTA copy (ES/EN) with the DLP diagnostic in /quiz (3)
     ✓ AC-038-01 — Spanish #booking CTA copy aligns with DLP diagnostic and drops obsolete manual-hours text 308ms
 ✓ src/__tests__/AC-032-quiz-redesign.test.ts (6 tests) 860ms
stderr | src/__tests__/privacy-page.test.tsx > privacy page > links to the policy from the landing footer
An update to Hero inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-031-04-lockout.test.ts (7 tests) 583ms
 ✓ src/__tests__/AC-038-03-resultado-insights.test.ts (6 tests) 512ms
 ✓ src/__tests__/AC-020-pricing.test.ts (2 tests) 565ms
   ✓ AC-020 pricing (2)
     ✓ AC-020-14: public pricing shows closed-scope B2B engagement formats with zero public prices in EN and ES 402ms
 ✓ src/__tests__/privacy-page.test.tsx (9 tests) 669ms
 ✓ src/__tests__/AC-039-01-legal-routes.test.ts (10 tests) 518ms
 ✓ src/__tests__/AC-027-ux-implementation.test.ts (7 tests) 476ms
 ✓ src/__tests__/AC-019-locale-parity.test.ts (6 tests) 471ms
   ✓ AC-019 locale parity (6)
     ✓ AC-019-22: the Spanish page says what the English page now says 431ms
 ✓ src/__tests__/AC-037-02-header-switcher-live-rerender.test.ts (4 tests) 441ms
 ✓ src/__tests__/AC-035-05-resultado-page.test.ts (8 tests) 377ms
 ✓ src/__tests__/AC-037-03-hero-heading-progress.test.ts (4 tests) 492ms
 ✓ src/__tests__/AC-031-06-login-panel.test.ts (7 tests) 436ms
 ✓ src/__tests__/AC-033-02-locale.test.ts (5 tests) 470ms
   ✓ AC-033 Task 2 — Locale in the quiz payload (5)
     ✓ threads the active i18n locale from /quiz through persistAndDispatchQuiz 449ms
stderr | src/__tests__/AC-039-06-copy-localization-booking-cta.test.ts > AC-039-06: Country-aware hero & quiz copy localization and #booking single CTA > AC-039-28 — Home #booking removes legacy manual-hours copy and renders a single /quiz CTA (es)
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-039-06-copy-localization-booking-cta.test.ts (9 tests) 488ms
 ✓ src/__tests__/AC-019-contact-email.test.ts (5 tests) 391ms
 ✓ src/__tests__/AC-037-04-back-navigation.test.ts (4 tests) 359ms
 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts (11 tests) 454ms
   ✓ AC-025: Remove fixed delivery durations and unify 48h proposal turnaround (11)
     ✓ AC-025-09: Rendered ES and EN landing pages display closed-scope operating mode labels and omit all fixed delivery durations 372ms
 ✓ src/__tests__/AC-031-11-ads-ui.test.ts (2 tests) 263ms
 ✓ src/__tests__/AC-020-nav.test.ts (1 test) 391ms
   ✓ AC-020 nav (1)
     ✓ AC-020-20: the nav label changes, the target stays 385ms
stderr | src/__tests__/AC-030-05-routing-ctas.test.ts > AC-030 Task 5 — SPA routing, landing CTAs & BookingWidget retirement > AC-030-23: App no longer renders the retired funnel at /quiz or /resultado
An update to Hero inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-031-12-summary-ui.test.ts (3 tests) 227ms
stderr | src/__tests__/brand-home-link.test.tsx > nav brand home link > renders the RexiAI brand as a link to the home page
An update to Hero inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-030-05-routing-ctas.test.ts (4 tests) 401ms
 ✓ src/__tests__/AC-019-about.test.ts (6 tests) 362ms
 ✓ src/__tests__/AC-032-cookie-banner.test.ts (5 tests) 347ms
 ✓ src/__tests__/brand-home-link.test.tsx (2 tests) 340ms
 ✓ src/__tests__/AC-034-15-env-docs.test.ts (5 tests) 11349ms
   ✓ AC-034 Task 15 — environment, documentation and Make retirement (5)
     ✓ AC-034-86: outbox schema, relay and secrets gates pass with no hardcoded secrets 11326ms
 ✓ src/__tests__/AC-039-03-quiz-country-selector.test.ts (5 tests) 293ms
 ✓ src/__tests__/footer-copyright.test.tsx (2 tests) 195ms
 ✓ src/__tests__/AC-037-05-modern-style-contract.test.ts (4 tests) 286ms
 ✓ src/__tests__/AC-023-mutation-kill.test.ts (6 tests) 283ms
 ✓ src/__tests__/AC-040-02-funnel-modules.test.ts (4 tests) 245ms
 ✓ src/__tests__/AC-038-02-persona-photo.test.ts (6 tests) 285ms
 ✓ src/__tests__/AC-035-06-gracias-page.test.ts (4 tests) 256ms
 ✓ src/__tests__/AC-031-07-calendar-ui.test.ts (3 tests) 275ms
 ✓ src/__tests__/AC-023-render-structure.test.ts (3 tests) 193ms
 ✓ src/__tests__/AC-012-result-views.test.tsx (2 tests) 170ms
warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
pre-commit: no repo-local hook and no convention entrypoint found — skipping (nothing enforced here)
 ✓ src/__tests__/AC-021-stryker-mutation.test.ts (19 tests) 159ms
 ✓ src/__tests__/PROP-035-funnel.test.ts (3 tests) 134ms
 ✓ src/__tests__/AC-024-metadata-locale.test.ts (4 tests) 120ms
 ✓ src/__tests__/AC-039-04-cal-geo-routing.test.ts (6 tests) 182ms
 ✓ src/__tests__/PROP-037-quiz-locale.test.ts (2 tests) 99ms
 ✓ src/__tests__/AC-019-document-head.test.ts (3 tests) 99ms
 ✓ src/__tests__/AC-034-04-frontend-idempotency.test.ts (5 tests) 116ms
 ✓ src/__tests__/PROP-033-visitor-email.test.ts (3 tests) 95ms
 ✓ src/__tests__/AC-036-quiz-ciberseguridad.test.ts (6 tests) 145ms
 ✓ src/__tests__/PROP-admin-session.test.ts (4 tests) 56ms
 ✓ src/__tests__/PROP-034-delivery.test.ts (5 tests) 85ms
 ✓ src/__tests__/AC-035-07-routing-deploy.test.ts (5 tests) 15111ms
   ✓ AC-035 Task 7 — rutas, build y retirada del embudo React (5)
     ✓ AC-035-38 — el build emite las tres páginas 14611ms
     ✓ AC-035-40 — la SPA deja de renderizar el embudo antiguo 439ms
 ✓ src/__tests__/PROP-ad-metrics.test.ts (4 tests) 56ms
 ✓ src/__tests__/AC-030-01-tracking.test.ts (6 tests) 44ms
 ✓ src/__tests__/AC-035-02-funnel-runtime.test.ts (7 tests) 118ms
 ✓ src/__tests__/AC-035-01-inventory-backup.test.ts (3 tests) 91ms
 ✓ src/__tests__/AC-020-document-head.test.ts (2 tests) 60ms
 ✓ src/__tests__/AC-039-02-api-config-geo.test.ts (7 tests) 76ms
 ✓ src/__tests__/AC-037-01-i18n-dictionary-locale.test.ts (5 tests) 70ms
 ✓ src/__tests__/AC-027-ci-supply-chain.test.ts (4 tests) 58ms
 ✓ src/__tests__/AC-031-07-calendar-api.test.ts (6 tests) 24ms
 ✓ src/__tests__/AC-034-01-delivery-schema.test.ts (6 tests) 23ms
 ✓ src/__tests__/AC-034-09-airtable-consumer.test.ts (6 tests) 16ms
 ✓ src/__tests__/AC-027-competitive-docs.test.ts (7 tests) 29ms
 ✓ src/__tests__/AC-032-quiz-domain.test.ts (7 tests) 22ms
 ✓ src/__tests__/AC-039-05-cal-webhook-partner.test.ts (5 tests) 19ms
 ✓ src/__tests__/AC-040-01-entrypoints-routing.test.ts (6 tests) 32ms
 ✓ src/__tests__/AC-035-03-quiz-core.test.ts (6 tests) 25ms
 ✓ src/__tests__/quiz-stage-coverage.test.ts (4 tests) 22ms
 ✓ src/__tests__/AC-034-07-worker-cron.test.ts (5 tests) 22ms
 ✓ src/__tests__/AC-031-10-ad-metrics.test.ts (7 tests) 17ms
 ✓ src/__tests__/AC-033-05-resend-delivery.test.ts (3 tests) 13ms
 ✓ src/__tests__/AC-034-10-meta-capi-consumer.test.ts (6 tests) 32ms
 ✓ src/__tests__/AC-034-05-noencaja-outbox.test.ts (4 tests) 22ms
 ✓ src/__tests__/AC-034-11-cal-webhook.test.ts (5 tests) 26ms
 ✓ src/__tests__/AC-033-04-email-design.test.ts (7 tests) 21ms
 ✓ src/__tests__/AC-034-02-quiz-ingestion.test.ts (6 tests) 22ms
 ✓ src/__tests__/AC-034-03-quiz-submit-api.test.ts (7 tests) 24ms
stderr | src/__tests__/AC-034-08-resend-consumer.test.ts > AC-034 Task 8 — Resend consumers > AC-034-45: Resend errors are classified transient or permanent
[quiz-email] Resend HTTP 429

stderr | src/__tests__/AC-034-08-resend-consumer.test.ts > AC-034 Task 8 — Resend consumers > AC-034-45: Resend errors are classified transient or permanent
[quiz-email] Resend HTTP 500

stderr | src/__tests__/AC-034-08-resend-consumer.test.ts > AC-034 Task 8 — Resend consumers > AC-034-45: Resend errors are classified transient or permanent
[quiz-email] Resend HTTP 400

stderr | src/__tests__/AC-034-08-resend-consumer.test.ts > AC-034 Task 8 — Resend consumers > AC-034-45: Resend errors are classified transient or permanent
[quiz-email] Resend HTTP 422

stderr | src/__tests__/AC-034-08-resend-consumer.test.ts > AC-034 Task 8 — Resend consumers > AC-034-45: Resend errors are classified transient or permanent
[quiz-email] Resend HTTP 401

stderr | src/__tests__/AC-034-08-resend-consumer.test.ts > AC-034 Task 8 — Resend consumers > AC-034-45: Resend errors are classified transient or permanent
[quiz-email] Resend HTTP 403

stderr | src/__tests__/AC-034-08-resend-consumer.test.ts > AC-034 Task 8 — Resend consumers > AC-034-45: Resend errors are classified transient or permanent
[quiz-email] Resend HTTP 404

 ✓ src/__tests__/AC-034-08-resend-consumer.test.ts (5 tests) 31ms
 ✓ src/__tests__/outbox.integration.test.ts (3 tests) 16ms
 ✓ src/__tests__/AC-033-03-email-content.test.ts (8 tests) 26ms
 ✓ src/__tests__/AC-034-13-cal-reconciliation.test.ts (5 tests) 33ms
 ✓ src/__tests__/AC-034-06-outbox-worker.test.ts (9 tests) 29ms
 ✓ src/__tests__/AC-031-05-session-config.test.ts (6 tests) 18ms
 ✓ src/__tests__/AC-035-08-walkthrough-handoff.test.ts (4 tests) 12ms
 ✓ src/__tests__/AC-031-02-session-token.test.ts (6 tests) 11ms
 ✓ src/__tests__/AC-034-12-booking-state-machine.test.ts (8 tests) 19ms
 ✓ src/__tests__/AC-030-02-scoring.test.ts (7 tests) 13ms
 ✓ src/__tests__/AC-023-legal-entity.test.ts (6 tests) 14ms
 ✓ src/__tests__/AC-031-11-ads-api.test.ts (5 tests) 23ms
 ✓ src/__tests__/AC-024-design-foundation.test.ts (3 tests) 13ms
 ✓ src/__tests__/AC-034-14-submission-status-api.test.ts (5 tests) 23ms
 ✓ src/__tests__/AC-020-locale-parity.test.ts (2 tests) 21ms
 ✓ src/__tests__/AC-024-test-migration.test.ts (2 tests) 10ms
 ✓ src/__tests__/AC-020-e2e-landing.test.ts (5 tests) 15ms
 ✓ src/__tests__/config-api.test.ts (3 tests) 9ms
 ✓ src/__tests__/AC-027-security-headers.test.ts (3 tests) 5ms
 ✓ src/__tests__/AC-032-e2e-verification.test.ts (5 tests) 6ms
 ✓ src/__tests__/AC-031-09-postgres.test.ts (2 tests) 10ms
 ✓ src/__tests__/api-function-budget.test.ts (3 tests) 5ms
 ✓ src/__tests__/AC-039-07-e2e-verification.test.ts (3 tests) 7ms
 ✓ src/__tests__/AC-031-08-e2e-journey.test.ts (4 tests) 6ms
 ✓ src/__tests__/AC-023-static-html.test.ts (2 tests) 4ms
 ✓ src/__tests__/AC-033-07-remove-meta-capi.test.ts (1 test) 4ms
 ✓ src/__tests__/AC-027-privacy-analytics-disclosure.test.ts (2 tests) 5ms

 Test Files  130 passed (130)
      Tests  682 passed (682)
   Start at  00:28:52
   Duration  22.37s (environment 56%, tests 30%, setup 7%, import 4%, transform 2%, worker 1%)

Environment  jsdom was created 130 times · 120.74s total, 56% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

## Quality gates

# Build Report — 040-english-funnel-urls

Autopilot: true
Autopilot decisions: 2

## Summary
Completed all 4 tasks in `specs/040-english-funnel-urls/10-tasks.md`:
1. Renamed static funnel HTML entrypoints to `result.html` and `thank-you.html`, updated `vite.config.ts` build inputs (`result`, `thankYou`), updated `src/funnel/routes.ts` to map `/result`, `/resultado`, `/thank-you`, and `/gracias`, and configured permanent 301 redirects in `vercel.json` (`/resultado` → `/result`, `/gracias` → `/thank-you`).
2. Renamed all 8 Spanish-named files under `src/funnel/` (`resultContent.ts`, `resultInsights.ts`, `resultDisqualified.ts`, `resultPage.ts`, `resultPage.css`, `resultPageView.ts`, `thankYouPage.ts`, `thankYouPage.css`) and their exported TypeScript symbols (`RESULT_CONTENT`, `DisqualifiedOptions`, `initDisqualifiedForm`, `ResultPageOptions`, `initResultPage`, `ResultView`, `initThankYouPage`) while preserving DOM IDs, CSS classes, Meta Pixel events, and runtime behavior.
3. Updated internal funnel navigation calls from `'/resultado'` to `'/result'` (`src/funnel/quizPage.ts`) and from `'/gracias'` to `'/thank-you'` (`src/funnel/resultPage.ts`).
4. Updated all affected Vitest suites, `tests/e2e/geo-routing-and-legal.e2e.ts`, `README.md`, `docs/migracion-quiz/02-cal-com-y-make.md`, `.env.example`, and added acceptance + property tests tracing `AC-040-01`…`AC-040-15`.

## Complexity summary
- ESLint (`npm run lint`) with `complexity <= 6`: **0 errors** (15 pre-existing warnings, none introduced by this spec).
- `.standards/scripts/principles-budget.sh --strict`: **PASS (exit 0)** — `src/funnel/quizPage.ts` stayed at `152/150` (`+0 lines, +0 methods`); all renamed/added modules are well within budget (`resultContent.ts` 52/150, `resultDisqualified.ts` 86/150, `resultInsights.ts` 95/150, `resultPage.ts` 133/150, `resultPageView.ts` 110/150, `thankYouPage.ts` 58/150, `routes.ts` 25/150).
- `.standards/scripts/check-code-principles.sh -BaseRef origin/main`: **0 FAIL(s), 3 WARN(s)** (1 pre-existing SRP non-growth hint on `src/funnel/quizPage.ts`, 2 pre-existing null-discipline hints on `quizPage.ts:49` and `routes.ts:22`).

## Gate results
- `traceability` (`.standards/scripts/check-scenario-traceability.sh`): **PASS** (`exit: 0`, `at: 2027-01-01T23:28:08Z`, 203 live scenarios including `AC-040-01`…`AC-040-15`)
- `complexity-and-principles` (`.standards/scripts/check-code-principles.sh -BaseRef origin/main`): **PASS** (`exit: 0`, `at: 2027-01-01T23:28:29Z`, 0 FAIL, 3 WARN)
- `secrets` (`.standards/scripts/check-no-hardcoded-secrets.sh`): **PASS** (`exit: 0`, `at: 2027-01-01T23:28:20Z`)
- `lint` (`npm run lint`): **PASS** (`exit: 0`, `at: 2027-01-01T23:29:23Z`, 0 errors)
- `build` (`npm run build`): **PASS** (`exit: 0`, `at: 2027-01-01T23:28:40Z`, emitted `dist/index.html`, `dist/quiz.html`, `dist/result.html`, `dist/thank-you.html`)
- `audit-trail` (`.standards/scripts/check-audit-trail.sh 040-english-funnel-urls`): **PASS** (`exit: 0`, `at: 2027-01-01T23:29:50Z`)

## Final test status
command: npm test -- --run
exit: 0
at: 2027-01-01T23:29:14Z
SUMMARY: mode=run exit=0 signal=1 log_lines=387 log=/tmp/pipeline/040-english-funnel-urls-builder-full-test-suite.log

## Final audit resolution (`32-final-audit.md`)
- `src/funnel/quizPage.ts` principles budget: confirmed `+0 lines, +0 methods` via `principles-budget.sh --strict` (exit 0).
- `README.md`, `docs/migracion-quiz/02-cal-com-y-make.md`, and `AC-035-07` / `AC-035-08` tests: updated in lockstep and green in the full suite.
- Historical `specs/035-migracion-template-ia-founders/30-report.md`: untouched, `AC-035-43` and `AC-035-44` remain green.
- Live Vercel 301 redirect check and live E2E browser run: justified as post-PR deploy verification (stage 5c); structurally verified locally via `vercel.json`, `vite build`, and Vitest suites.

## Remediation record
none

## Mutation testing

command: .standards/scripts/run-mutation.sh --tier mvp --risk standard --evidence specs/040-english-funnel-urls/30-report.md
exit: 0
at: 2027-01-01T23:32:47Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: SKIP
reason: skipped (tier: mvp)

## 32-final-audit.md

# Final Audit — 040-english-funnel-urls

## Incomplete
- None yet (pre-implementation audit; all 4 tasks in `10-tasks.md` will be implemented and verified against `AC-040-01`…`AC-040-15`).

## Assumed without checking
- `src/funnel/quizPage.ts` is currently `OVER` the 150-line principles budget (`152/150` lines); changing `'/resultado'` to `'/result'` must not grow its line count.
- `README.md` and `docs/migracion-quiz/02-cal-com-y-make.md` are asserted by existing tests (`AC-035-41`, `AC-035-42`, `AC-035-45`) and will be updated together with those tests.
- `src/__tests__/AC-035-08-walkthrough-handoff.test.ts` reads `specs/035-migracion-template-ia-founders/30-report.md` (historical artifact); that historical report will not be edited.

## Not exercised
- Live Vercel production 301 redirect responses (`curl -I https://www.rexi-ai.com/resultado` and `/gracias`) cannot be exercised locally before deployment; verified structurally via `vercel.json` parsing and tests, and will be verified on deploy by stage 5c.
- Live headless-browser execution of `tests/e2e/geo-routing-and-legal.e2e.ts` against a deployed preview URL is deferred to post-PR deploy verification (stage 5c).

## 40-deploy.md

# Deploy evidence

Deploy URL: https://rexi-ai-git-spec-040-englis-683e09-danielbueno76-4270s-projects.vercel.app
Build status: pass
Health check: pass (HTTP 200)
E2E: pass
Verdict: PASS
Checked at: 2027-01-01T23:38:44Z

## 45-decisions.md

Condition: Dev/preview middleware compatibility for /resultado and /gracias in src/funnel/routes.ts is phrased as optional ('if needed')
Options: Keep /resultado -> /result.html and /gracias -> /thank-you.html aliases in routes.ts vs remove them and rely solely on vercel.json 301 redirects
Chosen: Keep /resultado -> /result.html and /gracias -> /thank-you.html aliases in src/funnel/routes.ts alongside canonical /result -> /result.html and /thank-you -> /thank-you.html
Why: Most conservative reversible choice: preserves local dev/preview compatibility for legacy Spanish URLs while vercel.json enforces production 301 redirects
Reversibility: Reversible by removing two map entries in src/funnel/routes.ts
At: 2027-01-01T23:23:06Z

Condition: Exported TypeScript symbol names for renamed funnel modules (beyond resultContent.ts) and HTML DOM IDs/CSS classes are not individually enumerated
Options: Rename exported TS symbols to English while preserving HTML DOM IDs and CSS classes vs keep Spanish TS exports vs also rename DOM IDs and CSS classes
Chosen: Rename exported TS symbols (initResultPage, ResultPageOptions, ResultView, initDisqualifiedForm, DisqualifiedOptions, initThankYouPage) while preserving existing DOM IDs and CSS class names
Why: Fulfills English exported symbols in src/funnel/ while avoiding unnecessary DOM/CSS churn and visual regression risk
Reversibility: Fully reversible via symbol or selector rename
At: 2027-01-01T23:23:06Z

