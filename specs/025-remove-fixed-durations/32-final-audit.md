# Final Audit: 025-remove-fixed-durations

## Incomplete

- [x] Task 1: Update `src/i18n/locales/es.ts` and `src/i18n/locales/en.ts` hero subtext and first capability deliverable to remove 10-day delivery promises.
- [x] Task 2: Update `src/i18n/locales/es.ts` and `src/i18n/locales/en.ts` pricing intro, diagnostic card, and implementation card to remove fixed week durations and unify 48 h proposal turnaround.
- [x] Task 3: Verify locale parity, zero fixed delivery durations, zero contradictory 24 h proposal turnaround, zero em/en-dashes, zero currency figures, NDA compliance, and no layout/CSS edits.
- [x] Task 4: Update existing tests (`AC-011-booking-ui.test.tsx`, `AC-020-hero.test.ts`, `AC-020-pricing.test.ts`, `AC-020-e2e-landing.test.ts`, `AC-022-landing-copy.test.ts`, `AC-024-hero-services.test.ts`, `AC-024-pricing-proof.test.ts`), update `tests/e2e/landing.e2e.ts`, and add `AC-025` acceptance tests tracing `AC-025-01` through `AC-025-11`.

## Assumed without checking

- None; all target locale files, affected tests, and E2E assertions were inspected and verified directly.

## Not exercised

- Live browser execution of `tests/e2e/landing.e2e.ts` against a deployed preview URL (deferred to Stage 5c `verify-production-deploy.sh`; script assertions are statically verified by `AC-020-e2e-landing.test.ts` and `AC-025-11`).
