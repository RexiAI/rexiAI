# Verification — 038-pre-ads-booking-resultado-polish

Verdict: PASS

No unaccounted behavior: diff touches only the files specified across Tasks 1–3 (`src/components/BookingSection.tsx`, `public/daniel-bueno.png`, `src/funnel/resultadoCopy.ts`, `src/funnel/resultadoInsights.ts`, `src/funnel/resultadoPageView.ts`, `src/funnel/resultadoPage.css`, `resultado.html`, and the spec-038/035 test files); `src/funnel/resultadoPage.ts` and Meta Pixel event dispatch are untouched.

## Evidence: scenario traceability

command: .standards/scripts/check-scenario-traceability.sh
exit: 0
at: 2027-01-01T22:34:39Z

Scenario IDs found: 168 live, 585 archived
PASS AC-038-01 — traced to a test
PASS AC-038-02 — traced to a test
PASS AC-038-03 — traced to a test
PASS AC-038-04 — traced to a test
PASS AC-038-05 — traced to a test
PASS AC-038-06 — traced to a test
PASS AC-038-07 — traced to a test
PASS AC-038-08 — traced to a test
PASS AC-038-09 — traced to a test
PASS AC-038-10 — traced to a test
PASS AC-038-11 — traced to a test
✔ Scenario traceability check: every scenario traced, every reference resolves.

## Evidence: full test suite

command: npm test
exit: 0
at: 2027-01-01T22:35:49Z

warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
SUMMARY: mode=run exit=0 signal=1 log_lines=334 log=/tmp/pipeline/038-builder-full-suite-final.log
full log: §Raw log: full test suite

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2027-01-01T22:35:49Z

> rexiai-website@0.0.0 lint
> eslint .

✖ 11 problems (0 errors, 11 warnings)
  0 errors and 6 warnings potentially fixable with the `--fix` option.
(0 errors and 0 warnings on all spec 038 changed and added files; all 11 warnings are pre-existing in untouched files.)

## Evidence: design-principles gate

command: .standards/scripts/check-code-principles.sh -BaseRef df3fa8d524397d0e18b8c9e7a236b0a1be5efcd8
exit: 0
at: 2027-01-01T22:35:49Z

Checking design principles in: . (tier: production)

--- DRY ---

--- YAGNI ---

--- SOLID ---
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

---------------------------------------------
✔ Design-principles check: 0 FAIL(s), 0 WARN(s).

## Evidence: scenario-to-behavior spot check

command: npx vitest run src/__tests__/AC-038-01-booking-copy.test.ts src/__tests__/AC-038-02-persona-photo.test.ts src/__tests__/AC-038-03-resultado-insights.test.ts
exit: 0
at: 2027-01-01T22:36:31Z

 ✓ src/__tests__/AC-038-02-persona-photo.test.ts (6 tests) 109ms
 ✓ src/__tests__/AC-038-03-resultado-insights.test.ts (6 tests) 216ms
 ✓ src/__tests__/AC-038-01-booking-copy.test.ts (3 tests) 367ms

 Test Files  3 passed (3)
      Tests  15 passed (15)

## Raw log: full test suite

command: npm test
exit: 0
at: 2027-01-01T22:35:49Z


> rexiai-website@0.0.0 test
> vitest run --exclude '.standards/**'


 RUN  v5.1.2 /home/dbueno/projects/rexiAI

 ✓ src/__tests__/AC-019-page-assembly.test.ts (4 tests) 935ms
   ✓ AC-019 page assembly (4)
     ✓ AC-019-24: the blocks render in the specified order 520ms
 ✓ src/__tests__/AC-030-04-result-page.test.ts (5 tests) 740ms
   ✓ AC-030 Task 4 — Result page (/resultado): Cal.com embed, VSL & no-encaja branch (5)
     ✓ AC-030-21: non-qualified follow-up form posts to webhook when set and shows confirmation cleanly when unset 321ms
 ✓ src/__tests__/AC-019-locale-default.test.ts (5 tests) 1248ms
   ✓ AC-019 default locale (5)
     ✓ AC-019-01: a first-time visitor gets Spanish 680ms
 ✓ src/__tests__/AC-024-hero-services.test.ts (6 tests) 1238ms
   ✓ AC-024-03 & AC-024-04: Hero and Services B2B rebrand (6)
     ✓ AC-024-08: Spanish Hero renders B2B DLP & Secure Automation positioning 464ms
 ✓ src/__tests__/AC-020-hero.test.ts (6 tests) 1259ms
   ✓ AC-020 hero (6)
     ✓ AC-020-01: the eyebrow is exact in both locales 557ms
 ✓ src/__tests__/AC-024-pricing-proof.test.ts (6 tests) 1267ms
   ✓ AC-024-05 & AC-024-06: Pricing and Proof B2B rebrand (6)
     ✓ AC-024-14: Pricing renders 2 closed-scope B2B cards with euro figures in both locales 576ms
 ✓ src/__tests__/AC-030-03-quiz-ui.test.ts (5 tests) 1174ms
   ✓ AC-030 Task 3 — Quiz UI (/quiz) & n8n webhook submission (5)
     ✓ AC-030-14: phone field is required when qualified and optional when not qualified (<20 empleados) 465ms
 ✓ src/__tests__/AC-024-about-booking-faq.test.ts (6 tests) 1361ms
   ✓ AC-024-07 & AC-024-08: About, Contact, BookingSection, and FAQ B2B rebrand (6)
     ✓ AC-024-20: About renders Daniel Bueno sober senior B2B profile 600ms
 ✓ src/__tests__/AC-022-landing-copy.test.ts (19 tests) 1415ms
   ✓ AC-022 landing copy (19)
     ✓ AC-022-01-01: label and text are separate boxes in each cell 459ms
stderr | src/__tests__/AC-023-legal-notice.test.ts > footer > AC-023-04-01 landing footer
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-020-about.test.ts (3 tests) 834ms
   ✓ AC-020 about (3)
     ✓ AC-020-16: About states Spain remote/on-site delivery and no Miami 501ms
stderr | src/__tests__/quiz-ui-coverage.test.ts > quiz submission and UI flow coverage > clears validation on contact change, prevents default submit and handles submitting state
An update to Quiz inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-023-legal-notice.test.ts (12 tests) 925ms
stderr | src/__tests__/privacy-page.test.tsx > privacy page > links to the policy from the landing footer
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/privacy-page.test.tsx (9 tests) 946ms
   ✓ privacy page (9)
     ✓ renders at /privacy instead of the landing page 326ms
 ✓ src/__tests__/quiz-ui-coverage.test.ts (5 tests) 847ms
   ✓ quiz submission and UI flow coverage (5)
     ✓ covers quiz flow initial state, custom environment, back, validation reset and submitting state 414ms
     ✓ clears validation on contact change, prevents default submit and handles submitting state 384ms
 ✓ src/__tests__/AC-019-services.test.ts (5 tests) 964ms
   ✓ AC-019 services (5)
     ✓ AC-019-09: the section carries two integrated B2B capabilities plus two Before/After cases 448ms
     ✓ AC-019-10: both capabilities and both examples render at 375, 768 and 1440 317ms
 ✓ src/__tests__/AC-019-hero.test.ts (4 tests) 924ms
   ✓ AC-019 hero (4)
     ✓ AC-019-04: the hero states the B2B offer in both locales 555ms
 ✓ src/__tests__/AC-035-04-quiz-page.test.ts (8 tests) 873ms
 ✓ src/__tests__/AC-032-quiz-redesign.test.ts (6 tests) 1137ms
   ✓ AC-032-03 — Bilingual /quiz redesign matching automatizado.es light-theme reference (6)
     ✓ AC-032-17: contact step renders single h1, localized fields, Ver mi informe / See my report, and phone gating 381ms
 ✓ src/__tests__/AC-031-03-login-logout.test.ts (9 tests) 1277ms
   ✓ AC-031 Task 3 — login / logout endpoints (9)
     ✓ AC-031-13: wrong username produces the identical body 418ms
     ✓ AC-031-18: secrets never echoed in success or failure bodies 431ms
 ✓ src/__tests__/AC-028-remove-technical-remediation.test.ts (8 tests) 745ms
   ✓ AC-028 remove technical remediation example (8)
     ✓ AC-028-05: ES landing renders two example rows in order 325ms
 ✓ src/__tests__/AC-032-resultado-i18n.test.ts (5 tests) 755ms
 ✓ src/__tests__/AC-027-ux-implementation.test.ts (7 tests) 619ms
   ✓ AC-027-22 recommendations implemented in the UI (2)
     ✓ R1: featured pricing card carries the recommended label in both locales 361ms
 ✓ src/__tests__/AC-019-free-banner-removed.test.ts (5 tests) 882ms
   ✓ AC-019 free banner removal (5)
     ✓ AC-019-07: free mode renders no banner and nothing saying FREE 480ms
 ✓ src/__tests__/AC-038-01-booking-copy.test.ts (3 tests) 952ms
   ✓ AC-038-01: Align #booking CTA copy (ES/EN) with the DLP diagnostic in /quiz (3)
     ✓ AC-038-01 — Spanish #booking CTA copy aligns with DLP diagnostic and drops obsolete manual-hours text 484ms
     ✓ AC-038-03 — #booking preserves /quiz primary CTA and configurable Cal.com secondary CTA 361ms
 ✓ src/__tests__/AC-031-01-password-hash.test.ts (7 tests) 1008ms
   ✓ AC-031 Task 1 — password hash verification (7)
     ✓ hash script prints nothing but the two env lines 398ms
stderr | src/__tests__/AC-002-landing-content.test.tsx > AC-002 > AC-002-03: Contact CTA is a mailto link
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-002-landing-content.test.tsx (4 tests) 725ms
   ✓ AC-002 (4)
     ✓ AC-002-01: Hero displays localized catchphrase 376ms
 ✓ src/__tests__/AC-026-customer-centric-responsive-landing.test.ts (15 tests) 1088ms
   ✓ AC-026 customer-centric responsive landing (15)
     ✓ AC-026-02: credentials remain as supporting proof after the CTAs 584ms
 ✓ src/__tests__/AC-020-services.test.ts (3 tests) 1216ms
   ✓ AC-020 services (3)
     ✓ AC-020-07: exactly two integrated B2B capability cards 794ms
 ✓ src/__tests__/landing-020-units.test.ts (5 tests) 1016ms
   ✓ landing 020 units (5)
     ✓ the hero exposes exactly two actions and one h1 528ms
 ✓ src/__tests__/AC-020-faq.test.ts (2 tests) 819ms
   ✓ AC-020 FAQ (2)
     ✓ AC-020-19: exactly five B2B Q/A pairs in both locales 592ms
stderr | src/__tests__/AC-001-i18n.test.tsx > AC-001 > AC-001-01: Default language is Spanish for a first-time visitor
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts (11 tests) 590ms
   ✓ AC-025: Remove fixed delivery durations and unify 48h proposal turnaround (11)
     ✓ AC-025-09: Rendered ES and EN landing pages display closed-scope operating mode labels and omit all fixed delivery durations 501ms
 ✓ src/__tests__/AC-020-proof.test.ts (2 tests) 785ms
   ✓ AC-020 proof (2)
     ✓ AC-020-10: engineering-standards and tax-advisor repos removed 574ms
 ✓ src/__tests__/AC-020-pricing.test.ts (2 tests) 838ms
   ✓ AC-020 pricing (2)
     ✓ AC-020-14: public pricing shows closed-scope B2B engagement formats with zero public prices in EN and ES 584ms
 ✓ src/__tests__/AC-019-proof.test.ts (4 tests) 725ms
   ✓ AC-019 proof (4)
     ✓ AC-019-11: the verifiable authority pillars render in English without hype or logos 367ms
 ✓ src/__tests__/AC-031-04-lockout.test.ts (7 tests) 740ms
 ✓ src/__tests__/AC-001-i18n.test.tsx (5 tests) 855ms
   ✓ AC-001 (5)
     ✓ AC-001-01: Default language is Spanish for a first-time visitor 390ms
 ✓ src/__tests__/AC-038-03-resultado-insights.test.ts (6 tests) 850ms
   ✓ AC-038-03: Render 2-3 concrete diagnostic points on /resultado qualified screen (6)
     ✓ AC-038-09 — Diagnostic points adapt deterministically across qualified answer variants 392ms
 ✓ src/__tests__/AC-031-06-login-panel.test.ts (7 tests) 577ms
 ✓ src/__tests__/AC-038-02-persona-photo.test.ts (6 tests) 327ms
 ✓ src/__tests__/AC-035-05-resultado-page.test.ts (8 tests) 530ms
 ✓ src/__tests__/AC-037-02-header-switcher-live-rerender.test.ts (4 tests) 554ms
 ✓ src/__tests__/AC-019-locale-parity.test.ts (6 tests) 666ms
   ✓ AC-019 locale parity (6)
     ✓ AC-019-22: the Spanish page says what the English page now says 622ms
 ✓ src/__tests__/AC-037-03-hero-heading-progress.test.ts (4 tests) 552ms
stderr | src/__tests__/AC-030-05-routing-ctas.test.ts > AC-030 Task 5 — SPA routing, landing CTAs & BookingWidget retirement > AC-030-23: App no longer renders the retired funnel at /quiz or /resultado
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-030-05-routing-ctas.test.ts (5 tests) 637ms
   ✓ AC-030 Task 5 — SPA routing, landing CTAs & BookingWidget retirement (5)
     ✓ AC-030-23: App no longer renders the retired funnel at /quiz or /resultado 379ms
 ✓ src/__tests__/AC-033-02-locale.test.ts (5 tests) 593ms
   ✓ AC-033 Task 2 — Locale in the quiz payload (5)
     ✓ threads the active i18n locale from /quiz through persistAndDispatchQuiz 565ms
 ✓ src/__tests__/AC-020-nav.test.ts (1 test) 480ms
   ✓ AC-020 nav (1)
     ✓ AC-020-20: the nav label changes, the target stays 473ms
 ✓ src/__tests__/AC-037-04-back-navigation.test.ts (4 tests) 491ms
 ✓ src/__tests__/AC-032-cookie-banner.test.ts (5 tests) 405ms
 ✓ src/__tests__/AC-019-contact-email.test.ts (5 tests) 740ms
   ✓ AC-019 contact email (5)
     ✓ AC-019-18: every rendered mailto points at the new address 495ms
 ✓ src/__tests__/AC-037-05-modern-style-contract.test.ts (4 tests) 485ms
   ✓ AC-037 Task 5 — Modern Slate/Navy Design System, Clean Option Cards & Unchanged Contract (4)
     ✓ AC-037-17 — Clean .quiz-option buttons render without legacy radio dots 324ms
stderr | src/__tests__/brand-home-link.test.tsx > nav brand home link > renders the RexiAI brand as a link to the home page
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-019-about.test.ts (6 tests) 636ms
   ✓ AC-019 about (6)
     ✓ AC-019-13: the landing page mounts the about block with its own dictionary 501ms
 ✓ src/__tests__/brand-home-link.test.tsx (2 tests) 525ms
   ✓ nav brand home link (2)
     ✓ renders the RexiAI brand as a link to the home page 402ms
 ✓ src/__tests__/AC-031-11-ads-ui.test.ts (2 tests) 371ms
 ✓ src/__tests__/AC-031-07-calendar-ui.test.ts (3 tests) 417ms
 ✓ src/__tests__/AC-023-mutation-kill.test.ts (6 tests) 471ms
   ✓ AC-023-03 legal notice page (2)
     ✓ AC-023-03-05 title set, restored on unmount, mailto and sections rendered 320ms
warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
pre-commit: no repo-local hook and no convention entrypoint found — skipping (nothing enforced here)
 ✓ src/__tests__/AC-021-stryker-mutation.test.ts (19 tests) 219ms
 ✓ src/__tests__/AC-031-12-summary-ui.test.ts (3 tests) 329ms
 ✓ src/__tests__/AC-035-01-inventory-backup.test.ts (3 tests) 100ms
 ✓ src/__tests__/AC-035-06-gracias-page.test.ts (4 tests) 327ms
 ✓ src/__tests__/PROP-034-delivery.test.ts (5 tests) 129ms
 ✓ src/__tests__/AC-034-04-frontend-idempotency.test.ts (5 tests) 192ms
 ✓ src/__tests__/AC-024-metadata-locale.test.ts (4 tests) 160ms
 ✓ src/__tests__/AC-023-render-structure.test.ts (3 tests) 201ms
 ✓ src/__tests__/AC-036-quiz-ciberseguridad.test.ts (6 tests) 227ms
 ✓ src/__tests__/PROP-admin-session.test.ts (4 tests) 110ms
 ✓ src/__tests__/AC-035-02-funnel-runtime.test.ts (7 tests) 176ms
 ✓ src/__tests__/PROP-037-quiz-locale.test.ts (2 tests) 142ms
 ✓ src/__tests__/PROP-033-visitor-email.test.ts (3 tests) 135ms
 ✓ src/__tests__/AC-034-15-env-docs.test.ts (5 tests) 18506ms
   ✓ AC-034 Task 15 — environment, documentation and Make retirement (5)
     ✓ AC-034-86: outbox schema, relay and secrets gates pass with no hardcoded secrets 18477ms
 ✓ src/__tests__/AC-012-result-views.test.tsx (2 tests) 229ms
 ✓ src/__tests__/PROP-ad-metrics.test.ts (4 tests) 92ms
 ✓ src/__tests__/PROP-035-funnel.test.ts (3 tests) 201ms
 ✓ src/__tests__/AC-019-document-head.test.ts (3 tests) 134ms
 ✓ src/__tests__/AC-020-document-head.test.ts (2 tests) 81ms
 ✓ src/__tests__/AC-037-01-i18n-dictionary-locale.test.ts (5 tests) 77ms
 ✓ src/__tests__/AC-030-01-tracking.test.ts (6 tests) 56ms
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

 ✓ src/__tests__/AC-034-08-resend-consumer.test.ts (5 tests) 60ms
 ✓ src/__tests__/AC-034-10-meta-capi-consumer.test.ts (6 tests) 76ms
 ✓ src/__tests__/AC-027-ci-supply-chain.test.ts (4 tests) 69ms
 ✓ src/__tests__/quiz-stage-coverage.test.ts (4 tests) 29ms
 ✓ src/__tests__/AC-027-competitive-docs.test.ts (7 tests) 33ms
 ✓ src/__tests__/AC-035-07-routing-deploy.test.ts (5 tests) 20662ms
   ✓ AC-035 Task 7 — rutas, build y retirada del embudo React (5)
     ✓ AC-035-38 — el build emite las tres páginas 20040ms
     ✓ AC-035-40 — la SPA deja de renderizar el embudo antiguo 534ms
 ✓ src/__tests__/AC-034-02-quiz-ingestion.test.ts (6 tests) 42ms
 ✓ src/__tests__/AC-032-quiz-domain.test.ts (7 tests) 33ms
 ✓ src/__tests__/AC-034-01-delivery-schema.test.ts (6 tests) 37ms
 ✓ src/__tests__/AC-034-13-cal-reconciliation.test.ts (5 tests) 35ms
 ✓ src/__tests__/AC-033-03-email-content.test.ts (8 tests) 31ms
 ✓ src/__tests__/AC-035-03-quiz-core.test.ts (6 tests) 35ms
 ✓ src/__tests__/AC-033-05-resend-delivery.test.ts (3 tests) 34ms
 ✓ src/__tests__/AC-034-11-cal-webhook.test.ts (5 tests) 33ms
 ✓ src/__tests__/AC-034-03-quiz-submit-api.test.ts (7 tests) 34ms
 ✓ src/__tests__/AC-034-09-airtable-consumer.test.ts (6 tests) 30ms
 ✓ src/__tests__/AC-034-14-submission-status-api.test.ts (5 tests) 47ms
 ✓ src/__tests__/AC-031-07-calendar-api.test.ts (6 tests) 44ms
 ✓ src/__tests__/AC-033-04-email-design.test.ts (7 tests) 36ms
 ✓ src/__tests__/AC-031-11-ads-api.test.ts (5 tests) 34ms
 ✓ src/__tests__/AC-034-06-outbox-worker.test.ts (9 tests) 53ms
 ✓ src/__tests__/AC-020-e2e-landing.test.ts (5 tests) 19ms
 ✓ src/__tests__/AC-034-12-booking-state-machine.test.ts (8 tests) 44ms
 ✓ src/__tests__/AC-034-07-worker-cron.test.ts (5 tests) 17ms
 ✓ src/__tests__/outbox.integration.test.ts (3 tests) 17ms
 ✓ src/__tests__/AC-031-02-session-token.test.ts (6 tests) 16ms
 ✓ src/__tests__/AC-035-08-walkthrough-handoff.test.ts (4 tests) 30ms
 ✓ src/__tests__/AC-031-05-session-config.test.ts (6 tests) 22ms
 ✓ src/__tests__/AC-031-10-ad-metrics.test.ts (7 tests) 24ms
 ✓ src/__tests__/AC-020-locale-parity.test.ts (2 tests) 21ms
 ✓ src/__tests__/AC-034-05-noencaja-outbox.test.ts (4 tests) 23ms
 ✓ src/__tests__/AC-023-legal-entity.test.ts (6 tests) 27ms
 ✓ src/__tests__/AC-030-02-scoring.test.ts (7 tests) 24ms
 ✓ src/__tests__/AC-024-design-foundation.test.ts (3 tests) 20ms
 ✓ src/__tests__/AC-032-e2e-verification.test.ts (5 tests) 12ms
 ✓ src/__tests__/AC-027-security-headers.test.ts (3 tests) 9ms
 ✓ src/__tests__/AC-024-test-migration.test.ts (2 tests) 16ms
 ✓ src/__tests__/config-api.test.ts (3 tests) 11ms
 ✓ src/__tests__/AC-031-09-postgres.test.ts (2 tests) 9ms
 ✓ src/__tests__/AC-027-privacy-analytics-disclosure.test.ts (2 tests) 7ms
 ✓ src/__tests__/AC-031-08-e2e-journey.test.ts (4 tests) 9ms
 ✓ src/__tests__/api-function-budget.test.ts (3 tests) 5ms
 ✓ src/__tests__/AC-033-07-remove-meta-capi.test.ts (1 test) 6ms
 ✓ src/__tests__/AC-023-static-html.test.ts (2 tests) 6ms

 Test Files  119 passed (119)
      Tests  620 passed (620)
   Start at  23:35:50
   Duration  29.13s (environment 54%, tests 32%, setup 7%, import 4%, transform 2%, worker 1%)

Environment  jsdom was created 119 times · 151.18s total, 54% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

