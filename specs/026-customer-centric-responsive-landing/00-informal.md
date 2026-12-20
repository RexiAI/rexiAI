# 026 — Customer-Centric, Responsive, UX-Law-Compliant Landing

## Problem

The landing page copy is self-centred. The hero opens with RexiAI's own identity and credentials first:

- `hero.eyebrow`: "Ciberseguridad DLP · Automatización segura · Pymes B2B (España)"
- `hero.headline`: "Frena fugas de datos corporativos sin informes que se quedan en un cajón."
- `hero.subtext`: "Especialistas en Microsoft 365 y Purview; también auditamos Google Workspace, entornos híbridos y ERP. Diagnosticamos brechas DLP, implantamos controles reales y automatizamos tus procesos críticos con alcance, precio y calendario cerrados antes de empezar." (subject is "we" / "Especialistas", not the buyer)
- `hero.proof`: "Ingeniería ex-Santander (ciberseguridad), BME y Verisure · Liderazgo técnico CISSP · NDA y RGPD art. 28 desde el día 1."

The same self-first framing recurs in services, pricing, proof, FAQ, and about: the first thing a visitor learns is who RexiAI is and where its engineers worked, not what the visitor's problem is, what it costs them, or what changes after hiring RexiAI. Credentials are valuable trust evidence, but they belong below the customer's problem and outcome, not in the opening frame.

Separately, the page must hold up as a responsive, UX-law-compliant experience: current hero sizing is a fixed jump (`--text-3xl: 32px` mobile → `--text-hero: 46px` at `min-width: 641px`), CTAs are `white-space: nowrap`, and no viewport-level regression checks exist for overflow or touch-target size.

## Goal

Make the landing customer-centric and responsive while satisfying established UX laws:

1. **Customer first in the message.** Rewrite ES and EN landing copy so every section starts from the visitor's situation, risk, or desired outcome, and positions RexiAI as the means to that outcome. Use second person ("you/your", "tu/tus") for the buyer's problem and outcome; first person only for the solution and evidence.
2. **Demote credentials to trust evidence.** Ex-Santander, BME, Verisure, CISSP, NDA and RGPD art. 28 remain present and accurate, but appear as supporting proof *after* the customer value proposition — never in the hero headline, hero subtext, or as the opening frame of a section.
3. **One clear next action.** Each section has a single primary action; the hero primary CTA is visually and structurally dominant, the secondary CTA is clearly subordinate. Choice count at each decision point stays small (Hick's law).
4. **Responsive by default.** Layout works from 320 px to 1440+ px with no horizontal overflow, fluid type/measure, stacked reflow on narrow viewports, and 44 px minimum touch targets (Fitts's law).
5. **UX-law compliance is explicit and checkable.** Design decisions cite the Laws of UX they satisfy (Jakob, Hick, Fitts, Proximity, Miller, Von Restorff, Doherty, Aesthetic-Usability, Peak-End, Serial Position) and accessibility (WCAG 2.1 AA), recorded in the spec's design read (`15-design.md`) and verified in acceptance tests.

## Requirements

1. **Customer-centric copy audit and rewrite (ES & EN):**
   - Rewrite `src/i18n/locales/es.ts` and `src/i18n/locales/en.ts` copy for hero, services, pricing, proof, about, FAQ, booking, contact, nav, and footer.
   - Hero `headline` and `subtext` express the buyer's problem/outcome first. The hero headline must not name RexiAI credentials (`Santander`, `BME`, `Verisure`, `CISSP`) or open with "Especialistas en" / "Specialists in".
   - Hero `proof` moves credentials to supporting trust evidence (or the Proof section does) and must sit after the value proposition and primary CTA. NDA / RGPD art. 28 wording preserved.
   - Section headings and body copy lead with the customer's situation ("Tu equipo...", "Your team...") and outcome before describing RexiAI's capability.
   - Keep factual claims, scope-closed messaging, 30-minute call / 48 h proposal turnaround, and all existing 025 invariants: strict ES/EN locale parity (no untranslated leaves), zero em-dashes/en-dashes in UI copy, zero public currency figures, strict NDA compliance (no full identity revealed publicly).
   - Pricing "¿Para quién no es este servicio?" and honest disqualification remain; FAQ answers keep the same legal and technical guarantees.

2. **Responsive layout:**
   - Audit `src/App.css` (and component CSS) for all landing sections. Eliminate horizontal overflow at 320 px, 375 px, 414 px, 768 px, 1024 px, 1440 px.
   - Replace fixed hero type jump with fluid scaling (e.g. `clamp()`) between mobile and desktop tokens; keep body measure within a readable line length (~45–75 ch for prose).
   - CTAs may wrap on narrow viewports; remove `white-space: nowrap` where it causes overflow. Primary and secondary CTAs stack or wrap cleanly, each target ≥44×44 px with adequate spacing to prevent mis-taps.
   - Navigation, language switcher, cards/grids, examples matrix, pricing, FAQ, booking widget, and footer reflow without clipped content or overlapping elements.
   - Preserve `prefers-reduced-motion` handling, visible focus ring, skip link, sticky nav behavior, and existing design tokens (no inline styles; use `var(--token)` only).

3. **UX laws:**
   - Produce a design read (`15-design.md`) listing the UX laws applied per landing section and the concrete design directive that satisfies each.
   - At minimum cover: Jakob (familiar B2B patterns), Hick (limited choices per step), Fitts (target sizes/placement), Proximity (group related proof/CTA), Miller (chunked copy, ≤7 items per group where lists exist), Von Restorff (one dominant primary CTA), Doherty (responsive feedback / fast perceived load), Aesthetic-Usability (clean hierarchy), Peak-End (strong hero and closing CTA), Serial Position (credible proof placed where it is remembered).
   - Accessibility: WCAG 2.1 AA contrast for all text and controls, semantic landmarks/headings order, keyboard reachability, accessible names for links/buttons, language switch updates `lang` attribute.

4. **Tests & verification:**
   - Update existing copy-pinning tests (`AC-020-e2e-landing`, `AC-020-hero`, `AC-020-pricing`, `AC-022-landing-copy`, `AC-024-hero-services`, `AC-024-pricing-proof`, `AC-025-remove-fixed-durations`, `tests/e2e/landing.e2e.ts`) to the rewritten copy.
   - Add acceptance tests for 026: hero customer-first invariant (no credential tokens in headline/eyebrow/subtext; second-person presence), ES/EN parity, no forbidden delivery/currency strings, responsive viewport checks (Playwright at 320/375/768/1024/1440 with no horizontal scroll and touch targets ≥44 px), and single dominant primary CTA per view.

## Non-goals

- No rebrand, new logo, new palette, new page, or new service offering.
- No change to legal pages (`Privacy`, `LegalNotice`) beyond any shared token/layout consistency needed for responsiveness.
- No removal of credentials, certifications, NDA, or RGPD claims — only their placement and framing change.
- No new dependencies or UI framework introduced for layout; use existing CSS and React only.
- No payment/booking/backend changes.

## Open questions

- None blocking. Copy edits in ES/EN are the main creative content; the specifier should keep the exact wording proposals in the task list so tests can pin them.
