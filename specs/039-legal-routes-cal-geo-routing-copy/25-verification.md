# Verification — 039-legal-routes-cal-geo-routing-copy

Verdict: PASS

Finding: no unaccounted behavior — every modified file maps directly to Tasks 1–7 in `10-tasks.md`, `15-design.md`, and `20-acceptance/AC-039-*.md`.

## Evidence: scenario traceability

command: bash .standards/scripts/check-scenario-traceability.sh --spec 039-legal-routes-cal-geo-routing-copy
exit: 0
at: 2026-12-31T18:20:22Z

Scenario IDs found: 199 live, 585 archived

PASS AC-039-01 — traced to a test
PASS AC-039-02 — traced to a test
PASS AC-039-03 — traced to a test
PASS AC-039-04 — traced to a test
PASS AC-039-05 — traced to a test
PASS AC-039-06 — traced to a test
PASS AC-039-07 — traced to a test
PASS AC-039-08 — traced to a test
PASS AC-039-09 — traced to a test
PASS AC-039-10 — traced to a test
PASS AC-039-11 — traced to a test
PASS AC-039-12 — traced to a test
PASS AC-039-13 — traced to a test
PASS AC-039-14 — traced to a test
PASS AC-039-15 — traced to a test
PASS AC-039-16 — traced to a test
PASS AC-039-17 — traced to a test
PASS AC-039-18 — traced to a test
PASS AC-039-19 — traced to a test
PASS AC-039-20 — traced to a test
PASS AC-039-21 — traced to a test
PASS AC-039-22 — traced to a test
PASS AC-039-23 — traced to a test
PASS AC-039-24 — traced to a test
PASS AC-039-25 — traced to a test
PASS AC-039-26 — traced to a test
PASS AC-039-27 — traced to a test
PASS AC-039-28 — traced to a test
PASS AC-039-29 — traced to a test
PASS AC-039-30 — traced to a test
PASS AC-039-31 — traced to a test

✔ Scenario traceability check: every scenario traced, every reference resolves.

## Evidence: full test suite

command: npm test
exit: 0
at: 2026-12-31T18:20:04Z

SUMMARY: mode=run exit=0 signal=1 log_lines=414 log=/tmp/pipeline-039-tests.log
full log: §Raw log: full test suite

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2026-12-31T18:19:51Z

> rexiai-website@0.0.0 lint
> eslint .

✖ 15 problems (0 errors, 15 warnings)

## Evidence: design-principles gate

command: bash .standards/scripts/check-code-principles.sh -BaseRef main
exit: 0
at: 2026-12-31T18:20:11Z

Checking design principles in: . (tier: production)

--- DRY ---
WARN Possible duplication (6x identical 4-line block, first at ./api/cal-webhook.ts:112): status: 503, /code: 'DELIVERY_STORE_NOT_CONFIGURED', /message: 'Delivery store is not configured', /res,
WARN Possible duplication (6x identical 4-line block, first at ./api/cal-webhook.ts:110): sendError({ /res, /status: 503, /if (!store) {
WARN Possible duplication (6x identical 4-line block, first at ./api/cal-webhook.ts:111): res, /status: 503, /code: 'DELIVERY_STORE_NOT_CONFIGURED', /sendError({
WARN Possible duplication (6x identical 4-line block, first at ./api/cal-webhook.ts:109): if (!store) { /sendError({ /res, /const store = resolveStore(deps)
WARN Possible duplication (6x identical 4-line block, first at ./api/cal-webhook.ts:113): code: 'DELIVERY_STORE_NOT_CONFIGURED', /message: 'Delivery store is not configured', /}) /status: 503,

--- SOLID ---
PASS SOLID-SRP (css): no oversized files
PASS SOLID-OCP (node): no large type-dispatch chains
PASS SOLID-LSP (node): no heavy instanceof dispatch
PASS SOLID-ISP (node): no fat interfaces
PASS SOLID-DIP (node): no domain→infrastructure imports

--- Component-per-file ---
PASS Component-per-file: no violations

--- Property tests ---
PASS Property tests (node): fast-check in use

--- Naming ---
WARN Naming: boolean flag parameter (hasDisqualifier) (./src/funnel/storage.ts:16)

--- Null discipline ---
WARN Null-discipline: return null (./src/funnel/storage.ts:43)
WARN Null-discipline: return null (./src/funnel/storage.ts:66)
WARN Null-discipline: return null (./src/funnel/storage.ts:72)
WARN Null-discipline: return null (./src/funnel/quizPage.ts:37)
WARN Null-discipline: return null (./src/funnel/routes.ts:21)
WARN Null-discipline: return null (./api/cal-webhook.ts:45)
WARN Null-discipline: return null (./api/cal-webhook.ts:58)
WARN Null-discipline: return null (./api/cal-webhook.ts:64)
WARN Null-discipline: return null (./api/cal-webhook.ts:69)

✔ Design-principles check: 0 FAIL(s), 15 WARN(s).

## Evidence: scenario-to-behavior spot check

command: npx vitest run src/__tests__/AC-039-01-legal-routes.test.ts src/__tests__/AC-039-02-api-config-geo.test.ts src/__tests__/AC-039-03-quiz-country-selector.test.ts src/__tests__/AC-039-04-cal-geo-routing.test.ts src/__tests__/AC-039-05-cal-webhook-partner.test.ts src/__tests__/AC-039-06-copy-localization-booking-cta.test.ts src/__tests__/AC-039-07-e2e-verification.test.ts
exit: 0
at: 2026-12-31T18:20:22Z

Spot-checked all 7 AC-039 acceptance test suites covering AC-039-01 through AC-039-31:
- Legal routes rewrite in vercel.json and src/funnel/routes.ts + SPA <Privacy /> / <LegalNotice /> rendering.
- /api/config geo header parsing, CALENDAR_URLS_BY_COUNTRY & CALENDAR_URL_DEFAULT sanitization, Cache-Control/Vary headers, and useSiteConfig fallback.
- Quiz #quiz-country selector ES/EN localization, geo pre-selection, phone prefix sync with VPN manual override, and FunnelStoredResult/buildQuizPayload persistence.
- resolveCalendarEmbedUrl generic resolution + buildCalendarConfig + resultadoPage.ts VPN-priority routing.
- api/cal-webhook.ts multi-secret HMAC-SHA256 verification (CAL_WEBHOOK_SECRET + CAL_WEBHOOK_SECRETS) and 503/401/200 behavior.
- Country-aware Hero eyebrow and quiz normativa_brechas copy for MX/US vs ES/other, plus #booking single /quiz CTA cleanup.
- Zero-dependency CDP E2E script tests/e2e/geo-routing-and-legal.e2e.ts.

## Raw log: full test suite

command: npm test
exit: 0
at: 2026-12-31T18:20:04Z


> rexiai-website@0.0.0 test
> vitest run --exclude '.standards/**'


 RUN  v5.1.2 /home/dbueno/projects/rexiAI

 ✓ src/__tests__/AC-036-quiz-ciberseguridad.test.ts (6 tests) 133ms
 ✓ src/__tests__/AC-037-05-modern-style-contract.test.ts (4 tests) 248ms
 ✓ src/__tests__/AC-024-hero-services.test.ts (6 tests) 1513ms
   ✓ AC-024-03 & AC-024-04: Hero and Services B2B rebrand (6)
     ✓ AC-024-08: Spanish Hero renders B2B DLP & Secure Automation positioning 589ms
 ✓ src/__tests__/AC-019-locale-default.test.ts (5 tests) 1828ms
   ✓ AC-019 default locale (5)
     ✓ AC-019-01: a first-time visitor gets Spanish 836ms
     ✓ AC-019-03: toggling updates lang, the URL, the title and persists the choice 340ms
 ✓ src/__tests__/AC-024-about-booking-faq.test.ts (6 tests) 1761ms
   ✓ AC-024-07 & AC-024-08: About, Contact, BookingSection, and FAQ B2B rebrand (6)
     ✓ AC-024-20: About renders Daniel Bueno sober senior B2B profile 682ms
 ✓ src/__tests__/AC-022-landing-copy.test.ts (19 tests) 1919ms
   ✓ AC-022 landing copy (19)
     ✓ AC-022-01-01: label and text are separate boxes in each cell 624ms
 ✓ src/__tests__/AC-020-hero.test.ts (6 tests) 1807ms
   ✓ AC-020 hero (6)
     ✓ AC-020-01: the eyebrow is exact in both locales 610ms
     ✓ AC-020-05: the two B2B CTAs link to #booking and #services with zero WhatsApp 370ms
 ✓ src/__tests__/AC-024-pricing-proof.test.ts (6 tests) 2031ms
   ✓ AC-024-05 & AC-024-06: Pricing and Proof B2B rebrand (6)
     ✓ AC-024-14: Pricing renders 2 closed-scope B2B cards with euro figures in both locales 761ms
     ✓ AC-024-18: Proof eliminates tax-advisor showcase and apology intro 369ms
 ✓ src/__tests__/AC-030-03-quiz-ui.test.ts (5 tests) 2030ms
   ✓ AC-030 Task 3 — Quiz UI (/quiz) & n8n webhook submission (5)
     ✓ AC-030-14: phone field is required when qualified and optional when not qualified (<20 empleados) 921ms
     ✓ AC-030-15: completing quiz saves diag_result, posts full JSON webhook payload, and navigates to /result 432ms
 ✓ src/__tests__/AC-019-hero.test.ts (4 tests) 887ms
   ✓ AC-019 hero (4)
     ✓ AC-019-04: the hero states the B2B offer in both locales 569ms
 ✓ src/__tests__/AC-031-03-login-logout.test.ts (9 tests) 1350ms
   ✓ AC-031 Task 3 — login / logout endpoints (9)
     ✓ AC-031-13: wrong username produces the identical body 477ms
     ✓ AC-031-18: secrets never echoed in success or failure bodies 416ms
 ✓ src/__tests__/AC-019-page-assembly.test.ts (4 tests) 1012ms
   ✓ AC-019 page assembly (4)
     ✓ AC-019-24: the blocks render in the specified order 547ms
 ✓ src/__tests__/AC-026-customer-centric-responsive-landing.test.ts (15 tests) 1131ms
   ✓ AC-026 customer-centric responsive landing (15)
     ✓ AC-026-02: credentials remain as supporting proof after the CTAs 691ms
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

 ✓ src/__tests__/privacy-page.test.tsx (9 tests) 819ms
 ✓ src/__tests__/AC-031-01-password-hash.test.ts (7 tests) 1316ms
   ✓ AC-031 Task 1 — password hash verification (7)
     ✓ AC-031-01: correct password verifies 347ms
     ✓ AC-031-05: different salt, different hash on repeated runs 338ms
     ✓ hash script prints nothing but the two env lines 435ms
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

 ✓ src/__tests__/AC-020-about.test.ts (3 tests) 1034ms
   ✓ AC-020 about (3)
     ✓ AC-020-16: About states Spain remote/on-site delivery and no Miami 605ms
 ✓ src/__tests__/AC-002-landing-content.test.tsx (4 tests) 815ms
   ✓ AC-002 (4)
     ✓ AC-002-01: Hero displays localized catchphrase 496ms
 ✓ src/__tests__/AC-032-quiz-redesign.test.ts (6 tests) 1255ms
   ✓ AC-032-03 — Bilingual /quiz redesign matching automatizado.es light-theme reference (6)
     ✓ AC-032-14: progress bar shows TU DIAGNOSTICO · Pregunta n de 5 and integer % readout 326ms
     ✓ AC-032-17: contact step renders single h1, localized fields, Ver mi informe / See my report, and phone gating 420ms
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

 ✓ src/__tests__/AC-023-legal-notice.test.ts (12 tests) 786ms
 ✓ src/__tests__/AC-019-services.test.ts (5 tests) 983ms
   ✓ AC-019 services (5)
     ✓ AC-019-09: the section carries two integrated B2B capabilities plus two Before/After cases 464ms
 ✓ src/__tests__/AC-028-remove-technical-remediation.test.ts (8 tests) 1042ms
   ✓ AC-028 remove technical remediation example (8)
     ✓ AC-028-05: ES landing renders two example rows in order 515ms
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

stderr | src/__tests__/quiz-ui-coverage.test.ts > quiz submission and UI flow coverage > clears validation on contact change, prevents default submit and handles submitting state
An update to Quiz inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-030-04-result-page.test.ts (5 tests) 1134ms
   ✓ AC-030 Task 4 — Result page (/resultado): Cal.com embed, VSL & no-encaja branch (5)
     ✓ AC-030-18: qualified result renders 576 hours, 72 workdays, 4 categories, Cal.com iframe, promise copy, and fires VeCalendario once when consented 403ms
     ✓ AC-030-21: non-qualified follow-up form posts to webhook when set and shows confirmation cleanly when unset 457ms
 ✓ src/__tests__/AC-020-services.test.ts (3 tests) 1171ms
   ✓ AC-020 services (3)
     ✓ AC-020-07: exactly two integrated B2B capability cards 789ms
 ✓ src/__tests__/AC-020-pricing.test.ts (2 tests) 1038ms
   ✓ AC-020 pricing (2)
     ✓ AC-020-14: public pricing shows closed-scope B2B engagement formats with zero public prices in EN and ES 729ms
 ✓ src/__tests__/quiz-ui-coverage.test.ts (5 tests) 966ms
   ✓ quiz submission and UI flow coverage (5)
     ✓ covers quiz flow initial state, custom environment, back, validation reset and submitting state 452ms
     ✓ clears validation on contact change, prevents default submit and handles submitting state 465ms
 ✓ src/__tests__/AC-001-i18n.test.tsx (5 tests) 999ms
   ✓ AC-001 (5)
     ✓ AC-001-01: Default language is Spanish for a first-time visitor 490ms
 ✓ src/__tests__/AC-019-free-banner-removed.test.ts (5 tests) 1066ms
   ✓ AC-019 free banner removal (5)
     ✓ AC-019-07: free mode renders no banner and nothing saying FREE 609ms
 ✓ src/__tests__/AC-035-04-quiz-page.test.ts (8 tests) 1015ms
 ✓ src/__tests__/AC-032-resultado-i18n.test.ts (5 tests) 861ms
   ✓ AC-032-04 — Euro cost helper & fully bilingual /result (5)
     ✓ AC-032-20: qualified /result displays 28.800 €, 576, 72, 100/100, and 4 categories in ES 360ms
 ✓ src/__tests__/landing-020-units.test.ts (5 tests) 682ms
   ✓ landing 020 units (5)
     ✓ the hero exposes exactly two actions and one h1 307ms
 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts (11 tests) 721ms
   ✓ AC-025: Remove fixed delivery durations and unify 48h proposal turnaround (11)
     ✓ AC-025-09: Rendered ES and EN landing pages display closed-scope operating mode labels and omit all fixed delivery durations 637ms
 ✓ src/__tests__/AC-019-locale-parity.test.ts (6 tests) 665ms
   ✓ AC-019 locale parity (6)
     ✓ AC-019-22: the Spanish page says what the English page now says 618ms
 ✓ src/__tests__/AC-031-04-lockout.test.ts (7 tests) 681ms
 ✓ src/__tests__/AC-020-faq.test.ts (2 tests) 884ms
   ✓ AC-020 FAQ (2)
     ✓ AC-020-19: exactly five B2B Q/A pairs in both locales 633ms
 ✓ src/__tests__/AC-019-proof.test.ts (4 tests) 699ms
   ✓ AC-019 proof (4)
     ✓ AC-019-11: the verifiable authority pillars render in English without hype or logos 369ms
 ✓ src/__tests__/AC-020-proof.test.ts (2 tests) 805ms
   ✓ AC-020 proof (2)
     ✓ AC-020-10: engineering-standards and tax-advisor repos removed 556ms
 ✓ src/__tests__/AC-031-06-login-panel.test.ts (7 tests) 533ms
 ✓ src/__tests__/AC-037-02-header-switcher-live-rerender.test.ts (4 tests) 773ms
 ✓ src/__tests__/AC-033-02-locale.test.ts (5 tests) 789ms
   ✓ AC-033 Task 2 — Locale in the quiz payload (5)
     ✓ threads the active i18n locale from /quiz through persistAndDispatchQuiz 754ms
 ✓ src/__tests__/AC-019-contact-email.test.ts (5 tests) 754ms
   ✓ AC-019 contact email (5)
     ✓ AC-019-18: every rendered mailto points at the new address 547ms
 ✓ src/__tests__/AC-027-ux-implementation.test.ts (7 tests) 893ms
   ✓ AC-027-22 recommendations implemented in the UI (2)
     ✓ R1: featured pricing card carries the recommended label in both locales 567ms
 ✓ src/__tests__/AC-020-nav.test.ts (1 test) 668ms
   ✓ AC-020 nav (1)
     ✓ AC-020-20: the nav label changes, the target stays 649ms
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

 ✓ src/__tests__/AC-019-about.test.ts (6 tests) 527ms
   ✓ AC-019 about (6)
     ✓ AC-019-13: the landing page mounts the about block with its own dictionary 393ms
 ✓ src/__tests__/AC-030-05-routing-ctas.test.ts (4 tests) 467ms
   ✓ AC-030 Task 5 — SPA routing, landing CTAs & BookingWidget retirement (4)
     ✓ AC-030-23: App no longer renders the retired funnel at /quiz or /resultado 327ms
 ✓ src/__tests__/AC-037-03-hero-heading-progress.test.ts (4 tests) 616ms
 ✓ src/__tests__/AC-037-04-back-navigation.test.ts (4 tests) 591ms
   ✓ AC-037 Task 4 — Pregunta anterior Navigation & Selected-Option Restoration (4)
     ✓ AC-037-13 — Back button visibility and localized label on steps 1-5 317ms
 ✓ src/__tests__/AC-035-05-resultado-page.test.ts (8 tests) 562ms
 ✓ src/__tests__/AC-032-cookie-banner.test.ts (5 tests) 457ms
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

 ✓ src/__tests__/AC-031-11-ads-ui.test.ts (2 tests) 361ms
 ✓ src/__tests__/brand-home-link.test.tsx (2 tests) 463ms
   ✓ nav brand home link (2)
     ✓ renders the RexiAI brand as a link to the home page 356ms
 ✓ src/__tests__/AC-031-12-summary-ui.test.ts (3 tests) 330ms
 ✓ src/__tests__/AC-039-03-quiz-country-selector.test.ts (5 tests) 537ms
   ✓ AC-039-03: Quiz contact form country selector & persistence (5)
     ✓ AC-039-10 — Country selector renders with ES/EN labels and pre-selects detected country 327ms
 ✓ src/__tests__/AC-031-07-calendar-ui.test.ts (3 tests) 446ms
 ✓ src/__tests__/AC-023-mutation-kill.test.ts (6 tests) 343ms
 ✓ src/__tests__/AC-035-06-gracias-page.test.ts (4 tests) 339ms
 ✓ src/__tests__/AC-012-result-views.test.tsx (2 tests) 208ms
 ✓ src/__tests__/PROP-035-funnel.test.ts (3 tests) 227ms
 ✓ src/__tests__/AC-039-04-cal-geo-routing.test.ts (6 tests) 298ms
 ✓ src/__tests__/AC-023-render-structure.test.ts (3 tests) 299ms
warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
 ✓ src/__tests__/PROP-037-quiz-locale.test.ts (2 tests) 105ms
pre-commit: no repo-local hook and no convention entrypoint found — skipping (nothing enforced here)
 ✓ src/__tests__/AC-021-stryker-mutation.test.ts (19 tests) 181ms
 ✓ src/__tests__/AC-035-02-funnel-runtime.test.ts (7 tests) 121ms
 ✓ src/__tests__/AC-024-metadata-locale.test.ts (4 tests) 172ms
 ✓ src/__tests__/AC-019-document-head.test.ts (3 tests) 190ms
 ✓ src/__tests__/AC-034-04-frontend-idempotency.test.ts (5 tests) 139ms
 ✓ src/__tests__/AC-027-ci-supply-chain.test.ts (4 tests) 57ms
 ✓ src/__tests__/AC-035-01-inventory-backup.test.ts (3 tests) 104ms
 ✓ src/__tests__/PROP-034-delivery.test.ts (5 tests) 121ms
 ✓ src/__tests__/PROP-033-visitor-email.test.ts (3 tests) 80ms
 ✓ src/__tests__/AC-037-01-i18n-dictionary-locale.test.ts (5 tests) 80ms
 ✓ src/__tests__/PROP-admin-session.test.ts (4 tests) 93ms
 ✓ src/__tests__/PROP-ad-metrics.test.ts (4 tests) 95ms
 ✓ src/__tests__/AC-034-15-env-docs.test.ts (5 tests) 20320ms
   ✓ AC-034 Task 15 — environment, documentation and Make retirement (5)
     ✓ AC-034-86: outbox schema, relay and secrets gates pass with no hardcoded secrets 20260ms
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

 ✓ src/__tests__/AC-034-08-resend-consumer.test.ts (5 tests) 35ms
 ✓ src/__tests__/AC-020-document-head.test.ts (2 tests) 72ms
 ✓ src/__tests__/AC-027-competitive-docs.test.ts (7 tests) 34ms
 ✓ src/__tests__/AC-030-01-tracking.test.ts (6 tests) 58ms
 ✓ src/__tests__/AC-033-03-email-content.test.ts (8 tests) 77ms
 ✓ src/__tests__/AC-034-13-cal-reconciliation.test.ts (5 tests) 86ms
 ✓ src/__tests__/AC-034-06-outbox-worker.test.ts (9 tests) 59ms
 ✓ src/__tests__/AC-035-07-routing-deploy.test.ts (5 tests) 21970ms
   ✓ AC-035 Task 7 — rutas, build y retirada del embudo React (5)
     ✓ AC-035-38 — el build emite las tres páginas 21095ms
     ✓ AC-035-40 — la SPA deja de renderizar el embudo antiguo 812ms
 ✓ src/__tests__/AC-034-10-meta-capi-consumer.test.ts (6 tests) 78ms
 ✓ src/__tests__/AC-039-05-cal-webhook-partner.test.ts (5 tests) 36ms
 ✓ src/__tests__/AC-034-09-airtable-consumer.test.ts (6 tests) 27ms
 ✓ src/__tests__/AC-033-04-email-design.test.ts (7 tests) 42ms
 ✓ src/__tests__/AC-034-01-delivery-schema.test.ts (6 tests) 50ms
 ✓ src/__tests__/AC-034-11-cal-webhook.test.ts (5 tests) 62ms
 ✓ src/__tests__/AC-034-02-quiz-ingestion.test.ts (6 tests) 53ms
 ✓ src/__tests__/AC-032-quiz-domain.test.ts (7 tests) 66ms
 ✓ src/__tests__/AC-034-03-quiz-submit-api.test.ts (7 tests) 63ms
 ✓ src/__tests__/AC-034-14-submission-status-api.test.ts (5 tests) 37ms
 ✓ src/__tests__/quiz-stage-coverage.test.ts (4 tests) 74ms
 ✓ src/__tests__/AC-034-12-booking-state-machine.test.ts (8 tests) 40ms
 ✓ src/__tests__/AC-039-02-api-config-geo.test.ts (7 tests) 117ms
 ✓ src/__tests__/AC-035-03-quiz-core.test.ts (6 tests) 35ms
 ✓ src/__tests__/AC-031-07-calendar-api.test.ts (6 tests) 29ms
stderr | src/__tests__/AC-039-06-copy-localization-booking-cta.test.ts > AC-039-06: Country-aware hero & quiz copy localization and #booking single CTA > AC-039-28 — Home #booking removes legacy manual-hours copy and renders a single /quiz CTA (es)
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-039-06-copy-localization-booking-cta.test.ts (9 tests) 632ms
 ✓ src/__tests__/AC-035-08-walkthrough-handoff.test.ts (4 tests) 18ms
 ✓ src/__tests__/AC-034-05-noencaja-outbox.test.ts (4 tests) 21ms
 ✓ src/__tests__/AC-031-11-ads-api.test.ts (5 tests) 19ms
 ✓ src/__tests__/AC-023-legal-entity.test.ts (6 tests) 29ms
 ✓ src/__tests__/AC-031-10-ad-metrics.test.ts (7 tests) 20ms
 ✓ src/__tests__/AC-039-01-legal-routes.test.ts (10 tests) 918ms
   ✓ AC-039-01: Legal routes HTTP 200 in production and local preview (10)
     ✓ AC-039-03 — SPA renders <Privacy /> on /privacy without rendering Landing 394ms
 ✓ src/__tests__/AC-020-locale-parity.test.ts (2 tests) 28ms
 ✓ src/__tests__/AC-031-05-session-config.test.ts (6 tests) 21ms
 ✓ src/__tests__/AC-024-design-foundation.test.ts (3 tests) 20ms
 ✓ src/__tests__/AC-020-e2e-landing.test.ts (5 tests) 81ms
 ✓ src/__tests__/AC-034-07-worker-cron.test.ts (5 tests) 84ms
 ✓ src/__tests__/AC-030-02-scoring.test.ts (7 tests) 14ms
 ✓ src/__tests__/outbox.integration.test.ts (3 tests) 32ms
 ✓ src/__tests__/AC-031-02-session-token.test.ts (6 tests) 26ms
 ✓ src/__tests__/config-api.test.ts (3 tests) 17ms
 ✓ src/__tests__/AC-032-e2e-verification.test.ts (5 tests) 36ms
 ✓ src/__tests__/AC-033-05-resend-delivery.test.ts (3 tests) 34ms
 ✓ src/__tests__/AC-031-08-e2e-journey.test.ts (4 tests) 11ms
 ✓ src/__tests__/AC-024-test-migration.test.ts (2 tests) 24ms
 ✓ src/__tests__/AC-031-09-postgres.test.ts (2 tests) 11ms
 ✓ src/__tests__/AC-023-static-html.test.ts (2 tests) 11ms
 ✓ src/__tests__/AC-027-security-headers.test.ts (3 tests) 11ms
 ✓ src/__tests__/api-function-budget.test.ts (3 tests) 9ms
 ✓ src/__tests__/AC-033-07-remove-meta-capi.test.ts (1 test) 13ms
 ✓ src/__tests__/AC-027-privacy-analytics-disclosure.test.ts (2 tests) 7ms
 ✓ src/__tests__/AC-039-07-e2e-verification.test.ts (3 tests) 10ms

 Test Files  123 passed (123)
      Tests  649 passed (649)
   Start at  19:19:30
   Duration  33.33s (environment 54%, tests 31%, setup 8%, import 4%, transform 2%, worker 1%)

Environment  jsdom was created 123 times · 171.40s total, 54% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

