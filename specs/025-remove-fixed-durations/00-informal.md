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
