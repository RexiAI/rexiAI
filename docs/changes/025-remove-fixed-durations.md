# 025-remove-fixed-durations

> Spec pipeline archive. Original source: `specs/025-remove-fixed-durations/` (deleted by this script).
> Archived: 2026-12-20

## Original ask

# 025 — Remove Fixed Delivery Timelines & Unify 48h Proposal Turnaround

## Goal

Remove all fixed delivery duration promises (`2 semanas`, `4-6 semanas`, `2 weeks`, `4-6 weeks`, `10 días laborables`, `10 business days`) from the landing page so RexiAI does not promise unverified delivery timelines before scoping each client's environment (Microsoft 365, Google Workspace, hybrid, or ERP). Keep turnaround speed strictly on what RexiAI controls (the 30-minute technical call and a unified 48-hour closed-scope proposal turnaround).

## Requirements (CMO-validated)

1. **Remove all fixed delivery timelines across ES & EN (`src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`):**
   - Remove `10 días laborables` / `10 business days` from `hero.subtext` and `services.capabilities[0].deliverable`.
   - Remove `2 semanas` / `4-6 semanas` / `2 weeks` / `4-6 weeks` from `pricing.diagnostic` and `pricing.implementation` (`tag` and `figure`).
   - Replace with concrete closed-scope operating mode copy:
     - **ES:**
       - `hero.subtext`: `Especialistas en Microsoft 365 y Purview; también auditamos Google Workspace, entornos híbridos y ERP. Diagnosticamos brechas DLP, implantamos controles reales y automatizamos tus procesos críticos con alcance, precio y calendario cerrados antes de empezar.`
       - `services.capabilities[0].deliverable`: `Diagnóstico priorizado en modo lectura y hoja de ruta ejecutable con calendario cerrado, con implantación opcional en Microsoft Purview y controles anti-exfiltración en producción.`
       - `pricing.intro`: `Trabajamos con pymes de 25 a 250 empleados. Especialistas en Microsoft 365 y Purview, con alcance a medida para Google Workspace, entornos híbridos y ERP. Entregamos presupuesto y calendario cerrados en 48 h tras la sesión técnica de 30 minutos.`
       - `pricing.diagnostic.tag`: `Formato 01 · Diagnóstico`
       - `pricing.diagnostic.figure`: `Solo lectura · Alcance cerrado`
       - `pricing.diagnostic.note`: `Auditoría sin cambios en producción sobre correo, nube, permisos externos e IA generativa, con informe ejecutivo y hoja de ruta priorizada. Especialidad nativa en Microsoft 365 / Purview; alcance y calendario cerrados por escrito tras la llamada para Google Workspace y entornos híbridos.`
       - `pricing.implementation.tag`: `Formato 02 · Ejecución`
       - `pricing.implementation.figure`: `En producción · Alcance cerrado`
       - `pricing.implementation.note`: `Despliegue nativo en Microsoft Purview / M365 o arquitectura adaptada a tu stack corporativo, automatización segura de flujos internos sin datos expuestos, documentación técnica y traspaso al equipo IT. Precio y calendario cerrados antes de iniciar.`
     - **EN:**
       - `hero.subtext`: `Specialists in Microsoft 365 and Purview; we also audit Google Workspace, hybrid environments, and ERPs. We diagnose DLP gaps, deploy real controls, and securely automate your critical processes with fixed scope, price, and schedule agreed before work starts.`
       - `services.capabilities[0].deliverable`: `Read-only prioritized diagnostic and executable remediation roadmap on a fixed schedule, with optional production implementation in Microsoft Purview and anti-exfiltration controls.`
       - `pricing.intro`: `We work with B2B SMEs of 25 to 250 employees. Specialists in Microsoft 365 and Purview, with tailored scope for Google Workspace, hybrid environments, and ERPs. Closed-scope proposal and schedule within 48 hours of the 30-minute technical session.`
       - `pricing.diagnostic.tag`: `Format 01 · Diagnostic`
       - `pricing.diagnostic.figure`: `Read-only · Closed scope`
       - `pricing.diagnostic.note`: `Zero-change audit across email, cloud storage, external permissions, and generative AI, delivering an executive report and prioritized roadmap. Native specialty in Microsoft 365 / Purview; scope and schedule locked in writing after the call for Google Workspace and hybrid environments.`
       - `pricing.implementation.tag`: `Format 02 · Execution`
       - `pricing.implementation.figure`: `Production deployment · Closed scope`
       - `pricing.implementation.note`: `Native deployment in Microsoft Purview / M365 or architecture tailored to your corporate stack, secure internal workflow automation without exposed data, technical documentation, and IT handover. Fixed price and schedule agreed before kickoff.`
2. **Unify proposal turnaround to 48 hours:**
   - Replace the contradictory `24 h` / `24 hours` in `pricing.intro` with `48 h` / `48 hours` so it matches `booking.narrativePaid`, `booking.stepsFree`, and `booking.stepsPaid`.
3. **Preserve all existing invariants:**
   - Strict ES/EN locale parity (no untranslated leaves, zero em-dashes/en-dashes in UI copy, zero public currency figures, strict NDA compliance).
   - No layout/CSS redesign needed (copy-only change on existing `LandingSections` components).
4. **Update tests & E2E:**
   - Update unit, acceptance, and E2E tests (`AC-011-booking-ui.test.tsx`, `AC-020-hero.test.ts`, `AC-020-pricing.test.ts`, `AC-020-e2e-landing.test.ts`, `AC-022-landing-copy.test.ts`, `AC-024-hero-services.test.ts`, `AC-024-pricing-proof.test.ts`, `tests/e2e/landing.e2e.ts`) and add explicit acceptance tests for `025-remove-fixed-durations` verifying zero fixed week/day delivery promises (`2 semanas`, `4-6 semanas`, `2 weeks`, `4-6 weeks`, `10 días laborables`, `10 business days`, `24 h`, `24 hours`) and presence of the new closed-scope mode labels and 48 h turnaround.

## Tasks

# Tasks: 025 — Remove Fixed Delivery Timelines & Unify 48h Proposal Turnaround

Design: skipped (no UI surface)

Copy-only update on existing `src/i18n/locales/{es,en}.ts` and test files; no layout, component structure, or CSS changes.

---

## Task 1: Update ES & EN Hero and Services copy to remove fixed 10-day delivery promises

**Acceptance file:** `20-acceptance/AC-025-hero-services-copy.md`

### Acceptance criteria
- In `src/i18n/locales/es.ts`:
  - `hero.subtext` equals: `Especialistas en Microsoft 365 y Purview; también auditamos Google Workspace, entornos híbridos y ERP. Diagnosticamos brechas DLP, implantamos controles reales y automatizamos tus procesos críticos con alcance, precio y calendario cerrados antes de empezar.`
  - `services.capabilities[0].deliverable` equals: `Diagnóstico priorizado en modo lectura y hoja de ruta ejecutable con calendario cerrado, con implantación opcional en Microsoft Purview y controles anti-exfiltración en producción.`
- In `src/i18n/locales/en.ts`:
  - `hero.subtext` equals: `Specialists in Microsoft 365 and Purview; we also audit Google Workspace, hybrid environments, and ERPs. We diagnose DLP gaps, deploy real controls, and securely automate your critical processes with fixed scope, price, and schedule agreed before work starts.`
  - `services.capabilities[0].deliverable` equals: `Read-only prioritized diagnostic and executable remediation roadmap on a fixed schedule, with optional production implementation in Microsoft Purview and anti-exfiltration controls.`
- Neither `hero.subtext` nor `services.capabilities[0].deliverable` contains `10 días laborables` (ES) or `10 business days` (EN).

---

## Task 2: Update ES & EN Pricing copy to remove fixed week durations and unify 48h proposal turnaround

**Acceptance file:** `20-acceptance/AC-025-pricing-copy.md`

### Acceptance criteria
- In `src/i18n/locales/es.ts`:
  - `pricing.intro` equals: `Trabajamos con pymes de 25 a 250 empleados. Especialistas en Microsoft 365 y Purview, con alcance a medida para Google Workspace, entornos híbridos y ERP. Entregamos presupuesto y calendario cerrados en 48 h tras la sesión técnica de 30 minutos.`
  - `pricing.diagnostic.tag` equals: `Formato 01 · Diagnóstico`
  - `pricing.diagnostic.figure` equals: `Solo lectura · Alcance cerrado`
  - `pricing.diagnostic.note` equals: `Auditoría sin cambios en producción sobre correo, nube, permisos externos e IA generativa, con informe ejecutivo y hoja de ruta priorizada. Especialidad nativa en Microsoft 365 / Purview; alcance y calendario cerrados por escrito tras la llamada para Google Workspace y entornos híbridos.`
  - `pricing.implementation.tag` equals: `Formato 02 · Ejecución`
  - `pricing.implementation.figure` equals: `En producción · Alcance cerrado`
  - `pricing.implementation.note` equals: `Despliegue nativo en Microsoft Purview / M365 o arquitectura adaptada a tu stack corporativo, automatización segura de flujos internos sin datos expuestos, documentación técnica y traspaso al equipo IT. Precio y calendario cerrados antes de iniciar.`
- In `src/i18n/locales/en.ts`:
  - `pricing.intro` equals: `We work with B2B SMEs of 25 to 250 employees. Specialists in Microsoft 365 and Purview, with tailored scope for Google Workspace, hybrid environments, and ERPs. Closed-scope proposal and schedule within 48 hours of the 30-minute technical session.`
  - `pricing.diagnostic.tag` equals: `Format 01 · Diagnostic`
  - `pricing.diagnostic.figure` equals: `Read-only · Closed scope`
  - `pricing.diagnostic.note` equals: `Zero-change audit across email, cloud storage, external permissions, and generative AI, delivering an executive report and prioritized roadmap. Native specialty in Microsoft 365 / Purview; scope and schedule locked in writing after the call for Google Workspace and hybrid environments.`
  - `pricing.implementation.tag` equals: `Format 02 · Execution`
  - `pricing.implementation.figure` equals: `Production deployment · Closed scope`
  - `pricing.implementation.note` equals: `Native deployment in Microsoft Purview / M365 or architecture tailored to your corporate stack, secure internal workflow automation without exposed data, technical documentation, and IT handover. Fixed price and schedule agreed before kickoff.`
- Proposal turnaround in `pricing.intro` (`48 h` in ES, `48 hours` in EN) matches `booking.narrativePaid`, `booking.stepsFree`, and `booking.stepsPaid`.

---

## Task 3: Preserve locale parity, zero-fixed-duration, and formatting invariants across ES & EN

**Acceptance file:** `20-acceptance/AC-025-locale-invariants.md`

### Acceptance criteria
- Full serialized string leaves of `es` (`src/i18n/locales/es.ts`) and `en` (`src/i18n/locales/en.ts`) contain zero occurrences of:
  - `2 semanas`, `4-6 semanas`, `2 weeks`, `4-6 weeks`, `10 días laborables`, `10 business days` (case-insensitive)
  - `\b24\s*h\b` and `\b24\s*hours\b` (case-insensitive word-boundary match, leaving `contact.body`'s `24 horas laborables` email-reply SLA untouched)
- ES and EN dictionaries maintain identical key structure with zero empty or untranslated leaves.
- Zero em-dashes (`—`) and zero en-dashes (`–`) appear in any updated UI copy string in `es` or `en`.
- Zero public currency figures (`€`, `$`, `\bEUR\b`) appear anywhere in `es` or `en`.
- NDA compliance is preserved (no partner name, photo, or employer in either locale).
- No layout or CSS files (`src/App.css`, `src/pages/LandingSections.tsx`, etc.) are modified.

---

## Task 4: Align existing unit/acceptance/E2E tests and add 025 acceptance tests

**Acceptance file:** `20-acceptance/AC-025-test-e2e-alignment.md`

### Acceptance criteria
- Update all existing tests that asserted removed fixed delivery timelines to assert the new closed-scope operating mode copy and 48 h turnaround:
  - `src/__tests__/AC-011-booking-ui.test.tsx`
  - `src/__tests__/AC-020-hero.test.ts`
  - `src/__tests__/AC-020-pricing.test.ts`
  - `src/__tests__/AC-020-e2e-landing.test.ts`
  - `src/__tests__/AC-022-landing-copy.test.ts`
  - `src/__tests__/AC-024-hero-services.test.ts`
  - `src/__tests__/AC-024-pricing-proof.test.ts`
  - `tests/e2e/landing.e2e.ts`
- Add acceptance test suite(s) under `src/__tests__/` tracing every scenario ID `AC-025-01` through `AC-025-11`.
- Full Vitest test suite (`npm test`) passes with zero failures.

## Acceptance scenarios

## AC-025-01 — ES hero subtext and first capability deliverable omit 10-day timeline and use closed-scope copy
## AC-025-02 — EN hero subtext and first capability deliverable omit 10-day timeline and use closed-scope copy
## AC-025-03 — ES pricing intro unifies proposal turnaround to 48 h and removes 24 h
## AC-025-04 — EN pricing intro unifies proposal turnaround to 48 hours and removes 24 hours
## AC-025-05 — ES diagnostic and implementation cards use closed-scope operating mode copy with no fixed week durations
## AC-025-06 — EN diagnostic and implementation cards use closed-scope operating mode copy with no fixed week durations
## AC-025-07 — Neither ES nor EN locale contains any forbidden fixed delivery duration or contradictory 24 h proposal turnaround
## AC-025-08 — ES and EN locales preserve key parity, zero em/en-dashes, zero public currency figures, and 48 h booking alignment
## AC-025-09 — Rendered ES and EN landing pages display closed-scope operating mode labels and omit all fixed delivery durations
## AC-025-10 — Existing landing unit and acceptance test suites pass with updated closed-scope assertions
## AC-025-11 — E2E landing script asserts closed-scope mode labels in ES and EN instead of fixed week durations

## Verification

# Verification: 025-remove-fixed-durations

Verdict: PASS

No unaccounted behavior: every change in `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`, `src/__tests__/AC-011-booking-ui.test.tsx`, `src/__tests__/AC-020-hero.test.ts`, `src/__tests__/AC-020-pricing.test.ts`, `src/__tests__/AC-020-e2e-landing.test.ts`, `src/__tests__/AC-022-landing-copy.test.ts`, `src/__tests__/AC-024-hero-services.test.ts`, `src/__tests__/AC-024-pricing-proof.test.ts`, `src/__tests__/AC-025-remove-fixed-durations.test.ts`, and `tests/e2e/landing.e2e.ts` maps directly to Tasks 1–4 of `specs/025-remove-fixed-durations/10-tasks.md`. No layout, component, CSS, or backend API files were modified.

## Evidence: scenario traceability

command: bash .standards/scripts/check-scenario-traceability.sh --spec 025-remove-fixed-durations
exit: 0
at: 2026-12-20T20:09:27Z

Scenario IDs found: 11 live, 368 archived

PASS AC-025-01 — traced to a test
PASS AC-025-02 — traced to a test
PASS AC-025-03 — traced to a test
PASS AC-025-04 — traced to a test
PASS AC-025-05 — traced to a test
PASS AC-025-06 — traced to a test
PASS AC-025-07 — traced to a test
PASS AC-025-08 — traced to a test
PASS AC-025-09 — traced to a test
PASS AC-025-10 — traced to a test
PASS AC-025-11 — traced to a test

✔ Scenario traceability check: every scenario traced, every reference resolves.

## Evidence: full test suite

command: npm test
exit: 0
at: 2026-12-20T20:09:12Z

warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
SUMMARY: mode=run exit=0 signal=1 log_lines=483 log=/tmp/pipeline/025-remove-fixed-durations-builder-full-test-suite.log
full log: §Raw log: full test suite

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2026-12-20T20:09:13Z

> rexiai-website@0.0.0 lint
> eslint .

✖ 15 problems (0 errors, 15 warnings)
(All 15 warnings are pre-existing: 1 `import/order` in untouched `src/components/booking/BookingLayout.tsx` and 14 `no-console` in `tests/e2e/*.e2e.ts`; 0 complexity errors across all source and test files, every function at or below cyclomatic complexity 6.)

## Evidence: design-principles gate

command: bash .standards/scripts/check-code-principles.sh
exit: 1
at: 2026-12-20T20:09:28Z

Checking design principles in: . (tier: production)
PASS YAGNI (node): no premature abstractions detected
PASS YAGNI (python): no premature abstractions detected
FAIL Method body >20 lines (node): pre-existing in src/pages/{LegalNotice,Privacy}.tsx, src/components/Pricing.tsx, src/components/booking/hooks/useBookingFields.ts, and api/ (0 KISS_LINES failures on any spec-025 modified file)
FAIL SRP: god file (node) — pre-existing data/domain/api files; spec-025 made copy-only edits to existing pure data dictionaries (`src/i18n/locales/es.ts` 288 lines / 0 methods, `src/i18n/locales/en.ts` 292 lines / 0 methods) with 0 new methods or layout/component edits
✘ Design-principles check: 41 FAIL(s), 144 WARN(s).

## Evidence: scenario-to-behavior spot check

command: npx vitest run src/__tests__/AC-025-remove-fixed-durations.test.ts --reporter=verbose
exit: 0
at: 2026-12-20T20:10:01Z

 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts > AC-025: Remove fixed delivery durations and unify 48h proposal turnaround > AC-025-01: ES hero subtext and first capability deliverable omit 10-day timeline and use closed-scope copy
 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts > AC-025: Remove fixed delivery durations and unify 48h proposal turnaround > AC-025-02: EN hero subtext and first capability deliverable omit 10-day timeline and use closed-scope copy
 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts > AC-025: Remove fixed delivery durations and unify 48h proposal turnaround > AC-025-03: ES pricing intro unifies proposal turnaround to 48 h and removes 24 h
 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts > AC-025: Remove fixed delivery durations and unify 48h proposal turnaround > AC-025-04: EN pricing intro unifies proposal turnaround to 48 hours and removes 24 hours
 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts > AC-025: Remove fixed delivery durations and unify 48h proposal turnaround > AC-025-05: ES diagnostic and implementation cards use closed-scope operating mode copy with no fixed week durations
 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts > AC-025: Remove fixed delivery durations and unify 48h proposal turnaround > AC-025-06: EN diagnostic and implementation cards use closed-scope operating mode copy with no fixed week durations
 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts > AC-025: Remove fixed delivery durations and unify 48h proposal turnaround > AC-025-07: Neither ES nor EN locale contains any forbidden fixed delivery duration or contradictory 24 h proposal turnaround
 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts > AC-025: Remove fixed delivery durations and unify 48h proposal turnaround > AC-025-08: ES and EN locales preserve key parity, zero em/en-dashes, zero public currency figures, and 48 h booking alignment
 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts > AC-025: Remove fixed delivery durations and unify 48h proposal turnaround > AC-025-09: Rendered ES and EN landing pages display closed-scope operating mode labels and omit all fixed delivery durations
 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts > AC-025: Remove fixed delivery durations and unify 48h proposal turnaround > AC-025-10: Existing landing unit and acceptance test suites pass with updated closed-scope assertions
 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts > AC-025: Remove fixed delivery durations and unify 48h proposal turnaround > AC-025-11: E2E landing script asserts closed-scope mode labels in ES and EN instead of fixed week durations

 Test Files  1 passed (1)
      Tests  11 passed (11)

## Raw log: full test suite

command: npm test
exit: 0
at: 2026-12-20T20:09:12Z


> rexiai-website@0.0.0 test
> vitest run --exclude '.standards/**'


 RUN  v5.1.1 /home/dbueno/projects/rexiAI

 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts (11 tests) 401ms
   ✓ AC-025: Remove fixed delivery durations and unify 48h proposal turnaround (11)
     ✓ AC-025-09: Rendered ES and EN landing pages display closed-scope operating mode labels and omit all fixed delivery durations 353ms
stderr | src/__tests__/AC-003-inflight-copy.test.ts > AC-003 billing-aware in-flight copy > AC-003-28: billing disabled (es): in-flight label is the neutral dictionary copy
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/__tests__/AC-003-inflight-copy.test.ts > AC-003 billing-aware in-flight copy > AC-003-28: billing disabled (es): in-flight label is the neutral dictionary copy
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/__tests__/AC-003-inflight-copy.test.ts > AC-003 billing-aware in-flight copy > AC-003-29: billing enabled: in-flight label stays the Stripe copy (es + en)
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/__tests__/AC-003-inflight-copy.test.ts > AC-003 billing-aware in-flight copy > AC-003-29: billing enabled: in-flight label stays the Stripe copy (es + en)
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/__tests__/AC-008-customer-name-form.test.tsx > AC-008 capture the customer name > AC-008-03: a filled name is included in the POST body
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-024-about-booking-faq.test.ts (6 tests) 1221ms
   ✓ AC-024-07 & AC-024-08: About, Contact, BookingSection, and FAQ B2B rebrand (6)
     ✓ AC-024-20: About renders Daniel Bueno sober senior B2B profile 422ms
 ✓ src/__tests__/AC-024-pricing-proof.test.ts (6 tests) 1243ms
   ✓ AC-024-05 & AC-024-06: Pricing and Proof B2B rebrand (6)
     ✓ AC-024-14: Pricing renders 2 closed-scope B2B cards with euro figures in both locales 434ms
stderr | src/__tests__/AC-003-inflight-copy.test.ts > AC-003 billing-aware in-flight copy > AC-003-30: billing disabled (en): in-flight label is the en neutral copy
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/__tests__/AC-003-inflight-copy.test.ts > AC-003 billing-aware in-flight copy > AC-003-30: billing disabled (en): in-flight label is the en neutral copy
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-020-hero.test.ts (6 tests) 1251ms
   ✓ AC-020 hero (6)
     ✓ AC-020-01: the eyebrow is exact in both locales 406ms
 ✓ src/__tests__/landing-units.test.ts (6 tests) 1305ms
   ✓ landing units (6)
     ✓ falls back to Spanish when localStorage cannot be read at all 483ms
stderr | src/__tests__/AC-011-booking-ui.test.tsx > AC-011 > AC-011-06: Missing required fields block submission
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-011-booking-ui.test.tsx (6 tests) 1255ms
 ✓ src/__tests__/AC-022-landing-copy.test.ts (19 tests) 1392ms
 ✓ src/__tests__/AC-002-frontend-confirmation.render.test.tsx (4 tests) 1297ms
   ✓ AC-002-17: confirmation panel replaces the form (es) (2)
     ✓ AC-002-17: panel renders inline instead of the form with dictionary copy 568ms
 ✓ src/__tests__/AC-008-customer-name-form.test.tsx (4 tests) 1339ms
   ✓ AC-008 capture the customer name (4)
     ✓ AC-008-01: empty name blocks submit 535ms
     ✓ AC-008-02: whitespace-only name blocks submit 309ms
 ✓ src/__tests__/AC-003-inflight-copy.test.ts (4 tests) 1556ms
   ✓ AC-003 billing-aware in-flight copy (4)
     ✓ AC-003-28: billing disabled (es): in-flight label is the neutral dictionary copy 576ms
     ✓ AC-003-29: billing enabled: in-flight label stays the Stripe copy (es + en) 530ms
 ✓ src/__tests__/AC-019-locale-default.test.ts (5 tests) 905ms
   ✓ AC-019 default locale (5)
     ✓ AC-019-01: a first-time visitor gets Spanish 409ms
stderr | src/__tests__/AC-001-i18n.test.tsx > AC-001 > AC-001-01: Default language is Spanish for a first-time visitor
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/__tests__/AC-001-i18n.test.tsx > AC-001 > AC-001-02: Switching to English
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/__tests__/AC-001-i18n.test.tsx > AC-001 > AC-001-04: Language choice persists across reload
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-019-booking-money-story.test.ts (4 tests) 832ms
   ✓ AC-019 booking money story (4)
     ✓ AC-019-15: free mode tells the B2B diagnostic story and shows no price machinery 446ms
 ✓ src/__tests__/AC-020-about.test.ts (3 tests) 759ms
   ✓ AC-020 about (3)
     ✓ AC-020-16: About states Spain remote/on-site delivery and no Miami 408ms
stderr | src/__tests__/AC-001-i18n.test.tsx > AC-001 > AC-001-05: No hardcoded user-facing strings in components
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-001-i18n.test.tsx (5 tests) 786ms
   ✓ AC-001 (5)
     ✓ AC-001-01: Default language is Spanish for a first-time visitor 332ms
 ✓ src/__tests__/AC-003-confirmation-panel.test.ts (3 tests) 946ms
   ✓ AC-003 confirmation panel (no join link) (3)
     ✓ AC-003-32: panel shows facts and note, never the join link (es) 679ms
 ✓ src/__tests__/AC-019-services.test.ts (5 tests) 801ms
 ✓ src/__tests__/AC-024-hero-services.test.ts (6 tests) 996ms
   ✓ AC-024-03 & AC-024-04: Hero and Services B2B rebrand (6)
     ✓ AC-024-08: Spanish Hero renders B2B DLP & Secure Automation positioning 314ms
 ✓ src/__tests__/AC-020-services.test.ts (3 tests) 738ms
   ✓ AC-020 services (3)
     ✓ AC-020-07: exactly two integrated B2B capability cards 435ms
stderr | src/__tests__/AC-002-landing-content.test.tsx > AC-002 > AC-002-03: Contact CTA is a mailto link
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/__tests__/AC-002-landing-content.test.tsx > AC-002 > AC-002-04: Page structure has the main sections
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-002-landing-content.test.tsx (4 tests) 798ms
   ✓ AC-002 (4)
     ✓ AC-002-01: Hero displays localized catchphrase 425ms
 ✓ src/__tests__/AC-007-reschedule-page.test.ts (24 tests) 1242ms
 ✓ src/__tests__/AC-019-page-assembly.test.ts (4 tests) 684ms
 ✓ src/__tests__/AC-019-hero.test.ts (4 tests) 774ms
   ✓ AC-019 hero (4)
     ✓ AC-019-04: the hero states the B2B offer in both locales 457ms
 ✓ src/__tests__/AC-022-06-complexity-gate.test.ts (5 tests) 4074ms
   ✓ AC-022-06-05: .mjs files are held to complexity 6 (3)
     ✓ AC-022-06-05: npx eslint scripts tests exits 0 with no complexity errors 3744ms
stderr | src/__tests__/AC-023-legal-notice.test.ts > footer > AC-023-04-01 landing footer
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/landing-020-units.test.ts (5 tests) 703ms
   ✓ landing 020 units (5)
     ✓ the hero exposes exactly two actions and one h1 313ms
 ✓ src/__tests__/AC-019-free-banner-removed.test.ts (5 tests) 681ms
   ✓ AC-019 free banner removal (5)
     ✓ AC-019-07: free mode renders no banner and nothing saying FREE 306ms
 ✓ src/__tests__/AC-020-proof.test.ts (2 tests) 735ms
   ✓ AC-020 proof (2)
     ✓ AC-020-10: engineering-standards and tax-advisor repos removed 487ms
 ✓ src/__tests__/AC-020-pricing.test.ts (2 tests) 697ms
   ✓ AC-020 pricing (2)
     ✓ AC-020-14: public pricing shows closed-scope B2B engagement formats with zero public prices in EN and ES 466ms
stderr | src/__tests__/privacy-page.test.tsx > privacy page > links to the policy from the landing footer
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-023-legal-notice.test.ts (12 tests) 771ms
 ✓ src/__tests__/privacy-page.test.tsx (9 tests) 763ms
 ✓ src/__tests__/AC-019-proof.test.ts (4 tests) 700ms
   ✓ AC-019 proof (4)
     ✓ AC-019-11: the verifiable authority pillars render in English without hype or logos 381ms
 ✓ src/__tests__/AC-005-expose-funnel.test.ts (8 tests) 702ms
 ✓ src/__tests__/AC-020-faq.test.ts (2 tests) 604ms
   ✓ AC-020 FAQ (2)
     ✓ AC-020-19: exactly five B2B Q/A pairs in both locales 403ms
stderr | src/__tests__/brand-home-link.test.tsx > nav brand home link > renders the RexiAI brand as a link to the home page
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-019-about.test.ts (6 tests) 360ms
 ✓ src/__tests__/AC-019-contact-email.test.ts (5 tests) 422ms
stderr | src/__tests__/brand-home-link.test.tsx > nav brand home link > scrolls to the top on click instead of reloading the page
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/brand-home-link.test.tsx (2 tests) 442ms
   ✓ nav brand home link (2)
     ✓ renders the RexiAI brand as a link to the home page 328ms
 ✓ src/__tests__/AC-023-mutation-kill.test.ts (6 tests) 280ms
 ✓ src/__tests__/AC-022-06-run-watch.test.ts (9 tests) 512ms
 ✓ src/__tests__/AC-020-nav.test.ts (1 test) 415ms
   ✓ AC-020 nav (1)
     ✓ AC-020-20: the nav label changes, the target stays 410ms
 ✓ src/__tests__/config-loading.test.tsx (1 test) 300ms
 ✓ src/__tests__/AC-022-06-billing-chain.test.ts (13 tests) 259ms
 ✓ src/__tests__/AC-006-recording-output.test.ts (6 tests) 478ms
   ✓ AC-006 recording output (6)
     ✓ AC-006-19: a real muxed .mp4 really carries an audio stream (real ffmpeg/ffprobe) 445ms
 ✓ src/__tests__/AC-019-locale-parity.test.ts (6 tests) 475ms
   ✓ AC-019 locale parity (6)
     ✓ AC-019-22: the Spanish page says what the English page now says 433ms
 ✓ src/__tests__/AC-006-join-page.test.ts (8 tests) 294ms
 ✓ src/__tests__/AC-005-prod-switch.test.ts (8 tests) 253ms
 ✓ src/__tests__/AC-004-processor-rewiring.test.ts (17 tests) 181ms
 ✓ src/__tests__/AC-006-notice-locale.test.ts (11 tests) 208ms
 ✓ src/__tests__/AC-002-direct-booking.test.ts (13 tests) 176ms
 ✓ src/__tests__/AC-007-reschedule-api.test.ts (20 tests) 179ms
stderr | src/__tests__/AC-018-billing-guards.test.ts > AC-018 > AC-018-04: A Graph duration mismatch is advisory: charge succeeds with a warning field
[recorded-billing] duration mismatch: submitted=90 observed=40

stderr | src/__tests__/AC-018-billing-guards.test.ts > AC-018 > AC-018-06: A client email failure does not fail the webhook: operator effects stand and Stripe gets 200
[stripe-webhook] client confirmation email failed: Resend sandbox rejected recipient

 ✓ src/__tests__/AC-006-recording-bot-cli.test.ts (5 tests) 213ms
 ✓ src/__tests__/AC-012-result-views.test.tsx (2 tests) 185ms
 ✓ src/__tests__/AC-018-billing-guards.test.ts (8 tests) 216ms
 ✓ src/__tests__/AC-007-reschedule-link.test.ts (9 tests) 183ms
 ✓ src/__tests__/AC-023-render-structure.test.ts (3 tests) 189ms
 ✓ src/__tests__/AC-005-path-b-helper.test.ts (6 tests) 195ms
warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
pre-commit: no repo-local hook and no convention entrypoint found — skipping (nothing enforced here)
 ✓ src/__tests__/AC-021-stryker-mutation.test.ts (19 tests) 163ms
 ✓ src/__tests__/AC-022-06-dev-api-server.test.ts (8 tests) 143ms
 ✓ src/__tests__/AC-024-metadata-locale.test.ts (4 tests) 121ms
 ✓ src/__tests__/AC-003-operator-email.test.ts (10 tests) 109ms
 ✓ src/__tests__/AC-007-reschedule-emails.test.ts (12 tests) 142ms
 ✓ src/__tests__/AC-003-client-email.test.ts (9 tests) 104ms
 ✓ src/__tests__/AC-019-document-head.test.ts (3 tests) 125ms
 ✓ src/__tests__/AC-007-bookings.test.ts (8 tests) 120ms
 ✓ src/__tests__/AC-006-consent-notice.test.ts (5 tests) 132ms
 ✓ src/__tests__/AC-003-direct-path-emails.test.ts (3 tests) 166ms
 ✓ src/__tests__/AC-002-frontend-confirmation.test.ts (8 tests) 82ms
 ✓ src/__tests__/AC-004-auto-record-module.test.ts (6 tests) 94ms
 ✓ src/__tests__/AC-020-document-head.test.ts (2 tests) 59ms
 ✓ src/__tests__/AC-008-api-name-validation.test.ts (4 tests) 78ms
 ✓ src/__tests__/AC-003-availability-config.test.ts (9 tests) 82ms
stderr | src/__tests__/AC-015-billing-safety.test.ts > AC-015 > AC-015-06: Recorded billing with the correct bearer charges the pro-rata amount
[recorded-billing] payment-link email failed: RESEND_API_KEY not set

 ✓ src/__tests__/AC-015-billing-safety.test.ts (8 tests) 108ms
 ✓ src/__tests__/AC-022-06-m365-consent.test.ts (10 tests) 68ms
 ✓ src/__tests__/AC-006-availability-api.test.ts (7 tests) 74ms
 ✓ src/__tests__/AC-019-retire-superseded-tests.test.ts (4 tests) 74ms
 ✓ src/__tests__/AC-008-customer-name-form.test.ts (7 tests) 60ms
 ✓ src/__tests__/AC-006-bot-adapter.test.ts (31 tests | 1 skipped) 36ms
 ✓ src/__tests__/AC-006-notice-webhook.test.ts (3 tests) 81ms
 ✓ src/__tests__/AC-007-reschedule-validation.test.ts (17 tests) 66ms
 ✓ src/__tests__/AC-005-disk-guard.test.ts (11 tests) 83ms
 ✓ src/__tests__/booking-qualification.test.ts (4 tests) 63ms
 ✓ src/__tests__/AC-010-email.test.ts (3 tests) 46ms
 ✓ src/__tests__/AC-008-operator-email-name.test.ts (4 tests) 66ms
 ✓ src/__tests__/AC-013-deployment-config.test.ts (3 tests) 71ms
 ✓ src/__tests__/PROP-meeting-url.test.ts (6 tests) 46ms
 ✓ src/__tests__/AC-003-calendar-link.test.ts (6 tests) 66ms
 ✓ src/__tests__/AC-016-email-safety.test.ts (9 tests) 55ms
 ✓ src/__tests__/AC-017-idempotency.test.ts (6 tests) 44ms
 ✓ src/__tests__/AC-009-gcal-event.test.ts (5 tests) 55ms
 ✓ src/__tests__/AC-005-home-install.test.ts (7 tests) 38ms
 ✓ src/__tests__/AC-008-recording-folders.test.ts (8 tests) 41ms
 ✓ src/__tests__/AC-022-06-record-room.test.ts (6 tests) 30ms
 ✓ src/__tests__/AC-007-calendar-move.test.ts (10 tests) 44ms
 ✓ src/__tests__/AC-008-webhook-name.test.ts (2 tests) 14ms
 ✓ src/__tests__/AC-008-webhook.test.ts (6 tests) 34ms
 ✓ src/__tests__/AC-004-customer-brief.test.ts (9 tests) 32ms
 ✓ src/__tests__/PROP-participants.test.ts (9 tests) 42ms
 ✓ src/__tests__/AC-007-token-store.test.ts (8 tests) 21ms
 ✓ src/__tests__/AC-004-session-audio.test.ts (7 tests) 34ms
 ✓ src/__tests__/AC-004-transcription.test.ts (6 tests) 23ms
 ✓ src/__tests__/PROP-consent-notice.test.ts (8 tests) 31ms
 ✓ src/__tests__/AC-006-missed-meeting.test.ts (7 tests) 22ms
 ✓ src/__tests__/AC-004-issue-delivery.test.ts (6 tests) 27ms
 ✓ src/__tests__/AC-007-token.test.ts (5 tests) 22ms
 ✓ src/__tests__/AC-022-06-billing-reservation.test.ts (6 tests) 18ms
 ✓ src/__tests__/AC-005-gitignore.test.ts (1 test) 22ms
 ✓ src/__tests__/AC-006-branded-link.test.ts (8 tests) 24ms
 ✓ src/__tests__/AC-023-legal-entity.test.ts (6 tests) 36ms
 ✓ src/__tests__/AC-022-06-pulse-sink.test.ts (5 tests) 32ms
 ✓ src/__tests__/AC-022-06-session.test.ts (12 tests) 25ms
 ✓ src/__tests__/AC-005-pipeline-docs.test.ts (5 tests) 15ms
 ✓ src/__tests__/AC-020-locale-parity.test.ts (2 tests) 19ms
 ✓ src/__tests__/AC-024-design-foundation.test.ts (3 tests) 16ms
 ✓ src/__tests__/AC-020-e2e-landing.test.ts (5 tests) 16ms
 ✓ src/__tests__/AC-004-e2e-journeys.test.ts (6 tests) 15ms
 ✓ src/__tests__/AC-005-e2e-journeys.test.ts (6 tests) 14ms
 ✓ src/__tests__/billing-free-mode.test.tsx (4 tests) 16ms
 ✓ src/__tests__/AC-005-free-hour.test.ts (5 tests) 20ms
 ✓ src/__tests__/AC-004-runbook.test.ts (4 tests) 14ms
 ✓ src/__tests__/AC-005-home-runbook.test.ts (3 tests) 16ms
 ✓ src/__tests__/AC-022-06-parse-args.test.ts (8 tests) 14ms
 ✓ src/__tests__/AC-006-recordings-location.test.ts (6 tests) 12ms
 ✓ src/__tests__/AC-006-record-threshold.test.ts (8 tests) 18ms
 ✓ src/__tests__/AC-002-env-docs-cleanup.test.ts (2 tests) 24ms
 ✓ src/__tests__/AC-004-pricing.test.ts (6 tests) 12ms
 ✓ src/__tests__/AC-008-stripe-metadata-name.test.ts (1 test) 10ms
 ✓ src/__tests__/AC-024-test-migration.test.ts (2 tests) 10ms
 ✓ src/__tests__/AC-006-participant-count.test.ts (7 tests) 8ms
 ✓ src/__tests__/AC-008-direct-name.test.ts (1 test) 7ms
 ✓ src/__tests__/api-function-budget.test.ts (3 tests) 6ms
 ✓ src/__tests__/AC-023-static-html.test.ts (2 tests) 8ms
 ✓ src/__tests__/AC-014-providers-recorded-billing.test.ts (2 tests) 5ms
 ✓ src/__tests__/AC-008-recording-resolve-name.test.ts (2 tests) 6ms

 Test Files  131 passed (131)
      Tests  849 passed | 1 skipped (850)
   Start at  21:08:50
   Duration  21.72s (environment 62%, tests 21%, setup 9%, import 5%, transform 2%, worker 1%)

Environment  jsdom was created 131 times · 127.71s total, 62% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

## Quality gates

# Build Report: 025-remove-fixed-durations

## Summary

Implemented all 4 tasks of `specs/025-remove-fixed-durations/10-tasks.md`:

- **Task 1 (Hero & Services copy):** Updated `hero.subtext` and `services.capabilities[0].deliverable` in `src/i18n/locales/es.ts` and `src/i18n/locales/en.ts` to remove `10 días laborables` / `10 business days` promises and state fixed scope, price, and schedule agreed before work starts.
- **Task 2 (Pricing copy & 48 h unification):** Updated `pricing.intro`, `pricing.diagnostic` (`tag`, `figure`, `note`), and `pricing.implementation` (`tag`, `figure`, `note`) in `src/i18n/locales/es.ts` and `src/i18n/locales/en.ts` to replace `2 semanas` / `4-6 semanas` / `2 weeks` / `4-6 weeks` with closed-scope operating mode labels (`Solo lectura · Alcance cerrado`, `En producción · Alcance cerrado`, `Read-only · Closed scope`, `Production deployment · Closed scope`) and unify proposal turnaround to `48 h` / `48 hours` matching `booking`.
- **Task 3 (Locale invariants):** Verified ES/EN key parity, zero forbidden delivery durations, zero contradictory `24 h` / `24 hours` proposal turnarounds (preserving `es.contact.body`'s `24 horas laborables` email-reply SLA per `45-decisions.md`), zero em/en-dashes, zero public currency figures, NDA compliance, and zero layout/CSS edits.
- **Task 4 (Tests & E2E alignment):** Updated all 7 affected test files (`AC-011-booking-ui.test.tsx`, `AC-020-hero.test.ts`, `AC-020-pricing.test.ts`, `AC-020-e2e-landing.test.ts`, `AC-022-landing-copy.test.ts`, `AC-024-hero-services.test.ts`, `AC-024-pricing-proof.test.ts`) and `tests/e2e/landing.e2e.ts`, and added `src/__tests__/AC-025-remove-fixed-durations.test.ts` tracing `AC-025-01` through `AC-025-11`.

## Complexity Summary

- ESLint `complexity` gate (`<= 6` per function): **PASS** (`npm run lint` exited 0; 0 errors across all source and test files).
- Copy-only changes to `src/i18n/locales/{es,en}.ts` add 0 methods/functions; new helper functions in `src/__tests__/AC-025-remove-fixed-durations.test.ts` are concise and well within the `<= 6` cyclomatic complexity bound.

## Gate Results

| Gate | Script / Command | Exit | At (UTC) | Status |
|---|---|---|---|---|
| `traceability` | `bash .standards/scripts/check-scenario-traceability.sh --spec 025-remove-fixed-durations` | `0` | `2026-12-20T20:09:27Z` | PASS (11 live, 368 archived) |
| `complexity` | `npm run lint` | `0` | `2026-12-20T20:09:13Z` | PASS (0 errors, 15 pre-existing warnings) |
| `format` | `npm run format:check` | `0` | `2026-12-20T20:09:05Z` | PASS |
| `build` | `npm run build` | `0` | `2026-12-20T20:09:05Z` | PASS (`tsc -b && vite build`) |
| `secrets` | `bash .standards/scripts/check-no-hardcoded-secrets.sh` | `0` | `2026-12-20T20:09:33Z` | PASS |
| `complexity-and-principles` | `bash .standards/scripts/check-code-principles.sh` | `1` | `2026-12-20T20:09:28Z` | 0 new code FAILs on modified files (41 pre-existing repo-wide SRP/data-file/API FAILs; `es.ts` and `en.ts` are existing pure data dictionaries with 0 methods) |

## Final Test Status

```
command: npm test
exit: 0
at: 2026-12-20T20:09:12Z
summary: SUMMARY: mode=run exit=0 signal=1 log_lines=483 log=/tmp/pipeline/025-remove-fixed-durations-builder-full-test-suite.log (including all 11 AC-025-01..11 scenarios)
```

## Final Audit Resolution (`32-final-audit.md`)

- **Incomplete:** All 4 tasks (Tasks 1–4) implemented and verified green.
- **Assumed without checking:** None; all locale files, affected tests, and E2E script were read and verified directly before and after editing.
- **Not exercised:** Live browser execution of `tests/e2e/landing.e2e.ts` against a deployed preview URL is deferred to Stage 5c (`verify-production-deploy.sh`); its assertions are statically verified by `AC-020-e2e-landing.test.ts` and `AC-025-11`.

## Remediation Record

- Phase 1 (pre-PR local gates): none.
- Phase 2 (CI): none.
- Phase 3 (deploy): none.


## Mutation testing

command: .standards/scripts/run-mutation.sh --tier mvp --risk standard --evidence specs/025-remove-fixed-durations/30-report.md
exit: 0
at: 2026-12-20T20:11:08Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: SKIP
reason: skipped (tier: mvp)

Autopilot: true
Autopilot decisions: 1

## 32-final-audit.md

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

## 40-deploy.md

# Deploy evidence

Deploy URL: https://rexi-ai-git-spec-025-remove-372734-danielbueno76-4270s-projects.vercel.app
Build status: pass
Health check: pass (HTTP 200)
E2E: pass
Verdict: PASS
Checked at: 2026-12-20T20:12:48Z

## 45-decisions.md

Condition: Acceptance criteria ambiguous — `00-informal.md` requirement 4 bans `24 h` / `24 hours`, while `src/i18n/locales/es.ts` `contact.body` contains `"24 horas laborables"` (email-reply SLA, matched in EN by `"one business day"`), and requirement 2 scopes the 24h-to-48h change specifically to `pricing.intro`.
Options: (A) Match `24 h` and `24 hours` with word boundaries (`/\b24\s*h\b/i`, `/\b24\s*hours\b/i`) so `contact.body`'s `"24 horas laborables"` email SLA is preserved untouched; (B) Also rewrite `es.contact.body` to remove `"24 horas laborables"`.
Chosen: Option A — match `24 h` and `24 hours` with word boundaries and leave `es.contact.body` untouched.
Why: Most conservative reversible option; requirement 2 explicitly scopes the proposal turnaround unification to `pricing.intro`, and `contact.body` is an email response SLA rather than a proposal or delivery duration promise.
Reversibility: High — editing `es.contact.body` later is a one-line copy change if desired.
At: 2026-12-20T20:06:00Z
