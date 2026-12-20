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
