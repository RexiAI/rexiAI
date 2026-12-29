# Verification — 037-quiz-bilingual-modern-ux

Finding: no unaccounted behavior observed across `quiz.html`, `src/i18n/quizMessages*.ts`, and `src/funnel/*`; all 5 question IDs, 20 option keys, scoring weights/flags, exit flow, webhook payload, Meta Pixel events, `diag_result` storage schema, and `4500ms` `/resultado` transition remain unchanged.

## Evidence: scenario traceability

command: .standards/scripts/check-scenario-traceability.sh --spec 037-quiz-bilingual-modern-ux
exit: 0
at: 2026-12-29T15:50:25Z

Scenario IDs found: 157 live, 585 archived

PASS AC-037-01 — traced to a test
PASS AC-037-02 — traced to a test
PASS AC-037-03 — traced to a test
PASS AC-037-04 — traced to a test
PASS AC-037-05 — traced to a test
PASS AC-037-06 — traced to a test
PASS AC-037-07 — traced to a test
PASS AC-037-08 — traced to a test
PASS AC-037-09 — traced to a test
PASS AC-037-10 — traced to a test
PASS AC-037-11 — traced to a test
PASS AC-037-12 — traced to a test
PASS AC-037-13 — traced to a test
PASS AC-037-14 — traced to a test
PASS AC-037-15 — traced to a test
PASS AC-037-16 — traced to a test
PASS AC-037-17 — traced to a test
PASS AC-037-18 — traced to a test
PASS AC-037-19 — traced to a test
PASS AC-037-20 — traced to a test

✔ Scenario traceability check: every scenario traced, every reference resolves.

## Evidence: full test suite

command: npm test
exit: 0
at: 2026-12-29T15:50:19Z

warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
SUMMARY: mode=run exit=0 signal=1 log_lines=304 log=/tmp/pipeline/037-quiz-bilingual-modern-ux-builder-suite.log
full log: §Raw log: full test suite

## Evidence: complexity gate

command: npx eslint src/funnel src/i18n/quizMessages.ts src/i18n/quizMessagesEs.ts src/i18n/quizMessagesEn.ts src/__tests__/AC-037-*.test.ts src/__tests__/PROP-037-quiz-locale.test.ts
exit: 0
at: 2026-12-29T15:50:47Z

/home/dbueno/projects/rexiAI/src/funnel/local.ts
  17:3  warning  Unexpected console statement  no-console

✖ 1 problem (0 errors, 1 warning)

## Evidence: design-principles gate

command: .standards/scripts/check-code-principles.sh -BaseRef d271ece0dfdc3f08478578573d0d1aef37e7e88c
exit: 0
at: 2026-12-29T15:51:14Z

Checking design principles in: . (tier: production)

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

--- Null discipline ---
WARN Null-discipline: return null (./src/funnel/quizFormView.ts:61)
WARN Null-discipline: return null (./src/funnel/quizPage.ts:47)
WARN Null-discipline: return null (./src/funnel/quizLocale.ts:10)
WARN Null-discipline: return null (./src/funnel/quizLocale.ts:15)
WARN Null-discipline: return null (./src/funnel/quizLocale.ts:25)
WARN Null-discipline: null argument (./src/funnel/quizLocale.ts:45)

---------------------------------------------
✔ Design-principles check: 0 FAIL(s), 6 WARN(s).
  WARNs are review hints — verify each before merging.

## Evidence: scenario-to-behavior spot check

command: npx vitest run src/__tests__/AC-037-*.test.ts src/__tests__/PROP-037-quiz-locale.test.ts
exit: 0
at: 2026-12-29T15:51:34Z

Spot-checked all 20 scenarios (AC-037-01 through AC-037-20) plus property invariants (PROP-037):
- AC-037-01..04: Typed ES/EN dictionary parity, verbatim Spanish copy, ?lang= > localStorage > es resolution, invalid fallback, and replaceState URL/UTM/hash preservation.
- AC-037-05..08: Skip link, header brand + ES/EN aria-pressed switcher, live in-place re-render across questions/form/consent banner, and localized validation re-translation.
- AC-037-09..12: Step-1-only hero without legacy eyebrow/SVG, single visible <h1> promotion across views, and native <progress> across steps 1-5 + form (hidden on exit/prep).
- AC-037-13..16: "Pregunta anterior" / "Previous question" navigation, selected-option restoration on back from step 2-5 and form, and clean reset from exit screen.
- AC-037-17..20: Clean .quiz-option cards without radio dots, light-only Slate/Navy tokens, :focus-visible, reduced-motion, and unchanged scoring/webhook/Pixel/storage/4500ms redirect contract.

## Raw log: full test suite

command: npm test
exit: 0
at: 2026-12-29T15:50:19Z


> rexiai-website@0.0.0 test
> vitest run --exclude '.standards/**'


 RUN  v5.1.2 /home/dbueno/projects/rexiAI

 ✓ src/__tests__/AC-033-03-email-content.test.ts (8 tests) 22ms
 ✓ src/__tests__/AC-019-hero.test.ts (4 tests) 667ms
   ✓ AC-019 hero (4)
     ✓ AC-019-04: the hero states the B2B offer in both locales 369ms
 ✓ src/__tests__/AC-024-hero-services.test.ts (6 tests) 1204ms
   ✓ AC-024-03 & AC-024-04: Hero and Services B2B rebrand (6)
     ✓ AC-024-08: Spanish Hero renders B2B DLP & Secure Automation positioning 506ms
 ✓ src/__tests__/AC-032-quiz-redesign.test.ts (6 tests) 1039ms
   ✓ AC-032-03 — Bilingual /quiz redesign matching automatizado.es light-theme reference (6)
     ✓ AC-032-17: contact step renders single h1, localized fields, Ver mi informe / See my report, and phone gating 471ms
 ✓ src/__tests__/AC-019-locale-default.test.ts (5 tests) 1355ms
   ✓ AC-019 default locale (5)
     ✓ AC-019-01: a first-time visitor gets Spanish 641ms
 ✓ src/__tests__/AC-024-pricing-proof.test.ts (6 tests) 1395ms
   ✓ AC-024-05 & AC-024-06: Pricing and Proof B2B rebrand (6)
     ✓ AC-024-14: Pricing renders 2 closed-scope B2B cards with euro figures in both locales 540ms
 ✓ src/__tests__/AC-024-about-booking-faq.test.ts (6 tests) 1489ms
   ✓ AC-024-07 & AC-024-08: About, Contact, BookingSection, and FAQ B2B rebrand (6)
     ✓ AC-024-20: About renders Daniel Bueno sober senior B2B profile 621ms
 ✓ src/__tests__/AC-022-landing-copy.test.ts (19 tests) 1348ms
   ✓ AC-022 landing copy (19)
     ✓ AC-022-01-01: label and text are separate boxes in each cell 345ms
 ✓ src/__tests__/AC-020-hero.test.ts (6 tests) 1628ms
   ✓ AC-020 hero (6)
     ✓ AC-020-01: the eyebrow is exact in both locales 730ms
 ✓ src/__tests__/AC-030-03-quiz-ui.test.ts (5 tests) 1331ms
   ✓ AC-030 Task 3 — Quiz UI (/quiz) & n8n webhook submission (5)
     ✓ AC-030-14: phone field is required when qualified and optional when not qualified (<20 empleados) 589ms
stderr | src/__tests__/AC-001-i18n.test.tsx > AC-001 > AC-001-01: Default language is Spanish for a first-time visitor
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-001-i18n.test.tsx (5 tests) 672ms
stderr | src/__tests__/privacy-page.test.tsx > privacy page > links to the policy from the landing footer
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/privacy-page.test.tsx (9 tests) 734ms
stderr | src/__tests__/quiz-ui-coverage.test.ts > quiz submission and UI flow coverage > clears validation on contact change, prevents default submit and handles submitting state
An update to Quiz inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/landing-020-units.test.ts (5 tests) 657ms
   ✓ landing 020 units (5)
     ✓ the hero exposes exactly two actions and one h1 376ms
 ✓ src/__tests__/AC-032-resultado-i18n.test.ts (5 tests) 678ms
 ✓ src/__tests__/AC-031-03-login-logout.test.ts (9 tests) 982ms
   ✓ AC-031 Task 3 — login / logout endpoints (9)
     ✓ AC-031-18: secrets never echoed in success or failure bodies 428ms
 ✓ src/__tests__/quiz-ui-coverage.test.ts (5 tests) 695ms
   ✓ quiz submission and UI flow coverage (5)
     ✓ covers quiz flow initial state, custom environment, back, validation reset and submitting state 342ms
     ✓ clears validation on contact change, prevents default submit and handles submitting state 313ms
 ✓ src/__tests__/AC-020-about.test.ts (3 tests) 781ms
   ✓ AC-020 about (3)
     ✓ AC-020-16: About states Spain remote/on-site delivery and no Miami 400ms
 ✓ src/__tests__/AC-031-01-password-hash.test.ts (7 tests) 711ms
 ✓ src/__tests__/AC-030-04-result-page.test.ts (5 tests) 815ms
   ✓ AC-030 Task 4 — Result page (/resultado): Cal.com embed, VSL & no-encaja branch (5)
     ✓ AC-030-21: non-qualified follow-up form posts to webhook when set and shows confirmation cleanly when unset 306ms
stderr | src/__tests__/AC-023-legal-notice.test.ts > footer > AC-023-04-01 landing footer
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-023-legal-notice.test.ts (12 tests) 830ms
 ✓ src/__tests__/AC-019-services.test.ts (5 tests) 751ms
 ✓ src/__tests__/AC-019-page-assembly.test.ts (4 tests) 678ms
   ✓ AC-019 page assembly (4)
     ✓ AC-019-24: the blocks render in the specified order 326ms
 ✓ src/__tests__/AC-019-free-banner-removed.test.ts (5 tests) 644ms
stderr | src/__tests__/AC-002-landing-content.test.tsx > AC-002 > AC-002-03: Contact CTA is a mailto link
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-020-services.test.ts (3 tests) 817ms
   ✓ AC-020 services (3)
     ✓ AC-020-07: exactly two integrated B2B capability cards 487ms
 ✓ src/__tests__/AC-002-landing-content.test.tsx (4 tests) 718ms
   ✓ AC-002 (4)
     ✓ AC-002-01: Hero displays localized catchphrase 345ms
 ✓ src/__tests__/AC-020-proof.test.ts (2 tests) 875ms
   ✓ AC-020 proof (2)
     ✓ AC-020-10: engineering-standards and tax-advisor repos removed 507ms
     ✓ AC-020-11: 3 verifiable authority pillars, no invented proof or fake logos 360ms
 ✓ src/__tests__/AC-031-06-login-panel.test.ts (7 tests) 689ms
 ✓ src/__tests__/AC-028-remove-technical-remediation.test.ts (8 tests) 976ms
   ✓ AC-028 remove technical remediation example (8)
     ✓ AC-028-05: ES landing renders two example rows in order 367ms
 ✓ src/__tests__/AC-026-customer-centric-responsive-landing.test.ts (15 tests) 1166ms
   ✓ AC-026 customer-centric responsive landing (15)
     ✓ AC-026-02: credentials remain as supporting proof after the CTAs 525ms
     ✓ AC-026-03: hero keeps two CTAs with clear primary emphasis 370ms
 ✓ src/__tests__/AC-020-pricing.test.ts (2 tests) 861ms
   ✓ AC-020 pricing (2)
     ✓ AC-020-14: public pricing shows closed-scope B2B engagement formats with zero public prices in EN and ES 598ms
 ✓ src/__tests__/AC-027-ux-implementation.test.ts (7 tests) 464ms
 ✓ src/__tests__/AC-020-faq.test.ts (2 tests) 656ms
   ✓ AC-020 FAQ (2)
     ✓ AC-020-19: exactly five B2B Q/A pairs in both locales 456ms
 ✓ src/__tests__/AC-033-02-locale.test.ts (5 tests) 579ms
   ✓ AC-033 Task 2 — Locale in the quiz payload (5)
     ✓ threads the active i18n locale from /quiz through persistAndDispatchQuiz 542ms
 ✓ src/__tests__/AC-019-proof.test.ts (4 tests) 609ms
 ✓ src/__tests__/AC-019-locale-parity.test.ts (6 tests) 556ms
   ✓ AC-019 locale parity (6)
     ✓ AC-019-22: the Spanish page says what the English page now says 504ms
 ✓ src/__tests__/AC-020-nav.test.ts (1 test) 447ms
   ✓ AC-020 nav (1)
     ✓ AC-020-20: the nav label changes, the target stays 442ms
 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts (11 tests) 508ms
   ✓ AC-025: Remove fixed delivery durations and unify 48h proposal turnaround (11)
     ✓ AC-025-09: Rendered ES and EN landing pages display closed-scope operating mode labels and omit all fixed delivery durations 421ms
 ✓ src/__tests__/AC-031-04-lockout.test.ts (7 tests) 640ms
 ✓ src/__tests__/AC-019-contact-email.test.ts (5 tests) 527ms
   ✓ AC-019 contact email (5)
     ✓ AC-019-18: every rendered mailto points at the new address 390ms
stderr | src/__tests__/AC-030-05-routing-ctas.test.ts > AC-030 Task 5 — SPA routing, landing CTAs & BookingWidget retirement > AC-030-23: App no longer renders the retired funnel at /quiz or /resultado
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-030-05-routing-ctas.test.ts (5 tests) 542ms
   ✓ AC-030 Task 5 — SPA routing, landing CTAs & BookingWidget retirement (5)
     ✓ AC-030-23: App no longer renders the retired funnel at /quiz or /resultado 346ms
stderr | src/__tests__/brand-home-link.test.tsx > nav brand home link > renders the RexiAI brand as a link to the home page
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/brand-home-link.test.tsx (2 tests) 378ms
 ✓ src/__tests__/AC-019-about.test.ts (6 tests) 330ms
 ✓ src/__tests__/AC-031-07-calendar-ui.test.ts (3 tests) 276ms
 ✓ src/__tests__/AC-032-cookie-banner.test.ts (5 tests) 300ms
 ✓ src/__tests__/AC-031-12-summary-ui.test.ts (3 tests) 229ms
 ✓ src/__tests__/AC-031-11-ads-ui.test.ts (2 tests) 252ms
 ✓ src/__tests__/AC-023-mutation-kill.test.ts (6 tests) 293ms
 ✓ src/__tests__/AC-037-03-hero-heading-progress.test.ts (4 tests) 525ms
 ✓ src/__tests__/AC-037-02-header-switcher-live-rerender.test.ts (4 tests) 486ms
 ✓ src/__tests__/AC-037-04-back-navigation.test.ts (4 tests) 360ms
 ✓ src/__tests__/AC-035-04-quiz-page.test.ts (8 tests) 735ms
 ✓ src/__tests__/AC-023-render-structure.test.ts (3 tests) 194ms
warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
pre-commit: no repo-local hook and no convention entrypoint found — skipping (nothing enforced here)
 ✓ src/__tests__/AC-021-stryker-mutation.test.ts (19 tests) 207ms
 ✓ src/__tests__/AC-034-04-frontend-idempotency.test.ts (5 tests) 147ms
 ✓ src/__tests__/AC-035-05-resultado-page.test.ts (8 tests) 485ms
 ✓ src/__tests__/AC-012-result-views.test.tsx (2 tests) 202ms
 ✓ src/__tests__/AC-024-metadata-locale.test.ts (4 tests) 125ms
 ✓ src/__tests__/AC-037-05-modern-style-contract.test.ts (4 tests) 368ms
 ✓ src/__tests__/AC-035-01-inventory-backup.test.ts (3 tests) 172ms
 ✓ src/__tests__/AC-019-document-head.test.ts (3 tests) 131ms
 ✓ src/__tests__/PROP-034-delivery.test.ts (5 tests) 132ms
 ✓ src/__tests__/PROP-admin-session.test.ts (4 tests) 85ms
 ✓ src/__tests__/AC-035-06-gracias-page.test.ts (4 tests) 290ms
 ✓ src/__tests__/AC-036-quiz-ciberseguridad.test.ts (6 tests) 209ms
 ✓ src/__tests__/AC-020-document-head.test.ts (2 tests) 54ms
 ✓ src/__tests__/AC-030-01-tracking.test.ts (6 tests) 44ms
 ✓ src/__tests__/AC-027-ci-supply-chain.test.ts (4 tests) 57ms
 ✓ src/__tests__/PROP-ad-metrics.test.ts (4 tests) 74ms
 ✓ src/__tests__/PROP-035-funnel.test.ts (3 tests) 155ms
 ✓ src/__tests__/AC-034-10-meta-capi-consumer.test.ts (6 tests) 32ms
 ✓ src/__tests__/AC-035-02-funnel-runtime.test.ts (7 tests) 127ms
 ✓ src/__tests__/AC-027-competitive-docs.test.ts (7 tests) 33ms
 ✓ src/__tests__/AC-034-06-outbox-worker.test.ts (9 tests) 37ms
 ✓ src/__tests__/AC-031-07-calendar-api.test.ts (6 tests) 22ms
 ✓ src/__tests__/AC-037-01-i18n-dictionary-locale.test.ts (5 tests) 73ms
 ✓ src/__tests__/PROP-033-visitor-email.test.ts (3 tests) 70ms
 ✓ src/__tests__/AC-034-09-airtable-consumer.test.ts (6 tests) 28ms
 ✓ src/__tests__/AC-034-14-submission-status-api.test.ts (5 tests) 21ms
 ✓ src/__tests__/AC-034-13-cal-reconciliation.test.ts (5 tests) 32ms
 ✓ src/__tests__/AC-034-11-cal-webhook.test.ts (5 tests) 29ms
 ✓ src/__tests__/AC-023-legal-entity.test.ts (6 tests) 17ms
 ✓ src/__tests__/AC-034-01-delivery-schema.test.ts (6 tests) 24ms
 ✓ src/__tests__/AC-034-03-quiz-submit-api.test.ts (7 tests) 31ms
 ✓ src/__tests__/AC-034-12-booking-state-machine.test.ts (8 tests) 28ms
 ✓ src/__tests__/AC-034-02-quiz-ingestion.test.ts (6 tests) 41ms
 ✓ src/__tests__/AC-031-11-ads-api.test.ts (5 tests) 26ms
 ✓ src/__tests__/AC-034-05-noencaja-outbox.test.ts (4 tests) 58ms
 ✓ src/__tests__/AC-031-05-session-config.test.ts (6 tests) 20ms
 ✓ src/__tests__/AC-020-e2e-landing.test.ts (5 tests) 32ms
 ✓ src/__tests__/AC-024-design-foundation.test.ts (3 tests) 17ms
 ✓ src/__tests__/AC-035-07-routing-deploy.test.ts (5 tests) 18178ms
   ✓ AC-035 Task 7 — rutas, build y retirada del embudo React (5)
     ✓ AC-035-38 — el build emite las tres páginas 17625ms
     ✓ AC-035-40 — la SPA deja de renderizar el embudo antiguo 486ms
 ✓ src/__tests__/AC-020-locale-parity.test.ts (2 tests) 18ms
 ✓ src/__tests__/AC-032-quiz-domain.test.ts (7 tests) 25ms
 ✓ src/__tests__/AC-031-10-ad-metrics.test.ts (7 tests) 20ms
 ✓ src/__tests__/quiz-stage-coverage.test.ts (4 tests) 26ms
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

 ✓ src/__tests__/AC-034-08-resend-consumer.test.ts (5 tests) 36ms
 ✓ src/__tests__/AC-035-08-walkthrough-handoff.test.ts (4 tests) 11ms
 ✓ src/__tests__/outbox.integration.test.ts (3 tests) 17ms
 ✓ src/__tests__/AC-035-03-quiz-core.test.ts (6 tests) 27ms
 ✓ src/__tests__/AC-033-04-email-design.test.ts (7 tests) 24ms
 ✓ src/__tests__/AC-030-02-scoring.test.ts (7 tests) 15ms
 ✓ src/__tests__/AC-032-e2e-verification.test.ts (5 tests) 12ms
 ✓ src/__tests__/AC-033-05-resend-delivery.test.ts (3 tests) 20ms
 ✓ src/__tests__/AC-034-07-worker-cron.test.ts (5 tests) 21ms
 ✓ src/__tests__/AC-031-09-postgres.test.ts (2 tests) 12ms
 ✓ src/__tests__/AC-031-02-session-token.test.ts (6 tests) 17ms
 ✓ src/__tests__/PROP-037-quiz-locale.test.ts (2 tests) 102ms
 ✓ src/__tests__/AC-024-test-migration.test.ts (2 tests) 11ms
 ✓ src/__tests__/config-api.test.ts (3 tests) 8ms
 ✓ src/__tests__/AC-031-08-e2e-journey.test.ts (4 tests) 9ms
 ✓ src/__tests__/AC-027-security-headers.test.ts (3 tests) 6ms
 ✓ src/__tests__/AC-023-static-html.test.ts (2 tests) 6ms
 ✓ src/__tests__/AC-027-privacy-analytics-disclosure.test.ts (2 tests) 6ms
 ✓ src/__tests__/AC-033-07-remove-meta-capi.test.ts (1 test) 4ms
 ✓ src/__tests__/api-function-budget.test.ts (3 tests) 5ms
 ✓ src/__tests__/AC-034-15-env-docs.test.ts (5 tests) 7990ms
   ✓ AC-034 Task 15 — environment, documentation and Make retirement (5)
     ✓ AC-034-86: outbox schema, relay and secrets gates pass with no hardcoded secrets 7955ms

 Test Files  116 passed (116)
      Tests  605 passed (605)
   Start at  16:49:52
   Duration  27.50s (environment 56%, tests 30%, setup 8%, import 4%, transform 2%, worker 1%)

Environment  jsdom was created 116 times · 126.77s total, 56% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

