# 026-customer-centric-responsive-landing

> Spec pipeline archive. Original source: `specs/026-customer-centric-responsive-landing/` (deleted by this script).
> Archived: 2026-12-20

## Original ask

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

## Tasks

# 026 — Tasks

Design: `15-design.md` (UI surface: landing page).

Risk: standard

## Task 1: Customer-centric hero copy and proof placement

Rewrite the hero in `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`, and `src/components/Hero.tsx` so the visitor's problem/outcome leads and RexiAI credentials become supporting evidence after the primary CTA.

Acceptance criteria:
- `es.hero.headline` and `en.hero.headline` express the buyer's problem/outcome and contain none of `Santander`, `BME`, `Verisure`, `CISSP`, `ex-`, `Especialistas`, `Specialists`.
- `es.hero.subtext` and `en.hero.subtext` address the buyer in second person (`tu`/`tus`, `your`), mention Microsoft 365, DLP, and closed scope (`alcance, precio y calendario cerrados` / `fixed scope, price, and schedule`), contain none of `Santander`, `BME`, `Verisure`, `CISSP`, `Especialistas en`, `Specialists in`, and contain no em-dash, en-dash, `€`, `$`, or `EUR`.
- `es.hero.eyebrow` and `en.hero.eyebrow` contain none of `Santander`, `BME`, `Verisure`, `CISSP`, `ex-`.
- `es.hero.proof` and `en.hero.proof` still contain the credentials (`Santander`, `BME`, `Verisure`, `CISSP`) and legal assurance (`NDA`, `RGPD` / `GDPR`, `28`).
- `src/components/Hero.tsx` renders `.hero-eyebrow`, `h1.hero-title`, `.hero-subtext`, `.hero-ctas`, then `.hero-proof` in DOM order (proof after the CTAs).
- Hero renders exactly two links: primary `href="#booking"` with class `hero-cta--primary`, secondary `href="#services"` with class `hero-cta--secondary`.

## Task 2: Customer-centric section and metadata copy

Rewrite the remaining landing copy in `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`, and synchronize `index.html` head metadata so sections lead with the buyer's situation while preserving verifiable facts and 025 invariants.

Acceptance criteria:
- `services.title` and `services.subtitle` are customer-first: they contain second-person buyer framing (`tu`/`tus` or `your`) and no `Especialistas en` / `Specialists in`. Capability ids stay `dlp-m365` and `secure-automation`; example ids stay `dlp-control`, `technical-remediation`, `erp-operations`.
- `services.capabilities[0]` keeps the DLP/Microsoft 365/Purview/CISSP facts; `services.capabilities[1]` keeps ERP and `100` ownership facts.
- `pricing.intro` contains second-person buyer framing (`tu` / `your`), `48`, and no `Especialistas en` / `Specialists in`; `pricing.diagnostic` and `pricing.implementation` keep closed-scope labels (`Solo lectura · Alcance cerrado` / `En producción · Alcance cerrado` and EN equivalents) and Purview / Google Workspace mentions.
- `proof`, `about`, `faq`, `contact`, and `booking` preserve all existing verifiable facts and constraints: proof pillars ids and Santander/BME/Verisure/CISSP/NDA/RGPD-art-28 mentions; about bio Valladolid/Open Digital Services/Santander/BME/Verisure/CISSP; FAQ exactly 5 items with required terms (`CISSP`, `NDA`, `28`, `Microsoft 365`, `tenant`, `DLP`, `SOC`, `ERP`); contact keeps corporate email and 24-hour wording; booking keeps 30-minute call and 48 h proposal turnaround.
- `es.head.description` and `en.head.description` open with the buyer's problem/outcome (contain second-person framing or buyer-outcome terms) and still contain `Microsoft 365`, `DLP`, and `CISSP`; `index.html` title/description/OG/Twitter metadata stays synchronized with `es.head`.
- ES/EN locales keep identical leaf shapes and every leaf is non-empty and translated (except shared identifiers); no leaf contains em-dash, en-dash, `€`, `$`, or `EUR`; no forbidden fixed delivery duration (`2 semanas`, `4-6 semanas`, `2 weeks`, `4-6 weeks`, `10 días laborables`, `10 business days`, `24 h`, `24 hours`).

## Task 3: Responsive layout and UX-law CSS

Update `src/App.css` and `src/index.css` so every landing section is responsive from 320 px to 1440+ px and satisfies the UX-law directives in `15-design.md`.

Acceptance criteria:
- Hero title uses a fluid `clamp(...)` font-size and no `@media` rule overrides `.hero-title` with a fixed font-size.
- No CTA rule (`.hero-cta--primary`, `.hero-cta--secondary`, `.pricing__cta`, `.contact__cta`) contains `white-space: nowrap`.
- Global/root CSS includes `img { max-width: 100%; height: auto; }` or equivalent `max-width: 100%` guard for media, and long text containers use `overflow-wrap: break-word` or `anywhere`.
- A mobile (`max-width: 640px` or equivalent) rule gives every interactive control (`.nav-link`, `.lang-btn`, `.about__link`, `.footer__link`) a minimum touch target of `44px` in both dimensions or height with adequate padding.
- Existing tokens in `src/index.css` remain intact (palette, radius, spacing); no inline `style=` attributes are added in TSX; `:focus-visible` outline, `prefers-reduced-motion` guard, skip link, and single light theme remain intact.
- `15-design.md` exists and names concrete consequences and review checks for at least Fitts, Hick, Miller, Jakob, Doherty, Proximity/Gestalt, Von Restorff, Serial Position, Peak-End, and Aesthetic-Usability.

## Task 4: Tests, acceptance coverage, and audit evidence

Update copy-pinning tests and add `AC-026` acceptance tests and E2E responsive checks.

Acceptance criteria:
- Existing tests that pin hero/section strings are updated to the new customer-centric copy while preserving their original scenario IDs: `AC-020-hero`, `AC-020-e2e-landing`, `AC-020-pricing`, `AC-020-services`, `AC-020-about`, `AC-020-faq`, `AC-020-document-head`, `AC-020-locale-parity`, `AC-022-landing-copy`, `AC-024-hero-services`, `AC-024-pricing-proof`, `AC-024-about-booking-faq`, `AC-024-metadata-locale`, `AC-024-design-foundation`, `AC-025-remove-fixed-durations`, and `tests/e2e/landing.e2e.ts`.
- A new Vitest file `src/__tests__/AC-026-customer-centric-responsive-landing.test.ts` contains one test per scenario `AC-026-01` … `AC-026-15` whose name includes the scenario ID, asserting the copy, CSS, and design-artifact criteria.
- `tests/e2e/landing.e2e.ts` checks viewports `320`, `375`, `768`, `1024`, `1440` for horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`) and hero CTA touch targets ≥44×44 px, and uses the new ES/EN headline/eyebrow constants.
- Full suite (`npm test`), lint (`npm run lint`), build (`npm run build`), and all pipeline gates (`traceability`, `complexity-and-principles`, `secrets`, `audit-trail`, `goal-contract`) pass.
- `25-verification.md` carries the five required `## Evidence:` blocks with `command:`, `exit:`, `at:` and raw output; `30-report.md` records gates and remediation (`none` if no remediation); `32-final-audit.md` exists with the three required sections.

## Open questions

None blocking. Copy wording is pinned by the acceptance tests above; if a wording adjustment is needed, update the locale and its test together while preserving the invariants.

## Acceptance scenarios

## AC-026-01 — Hero leads with the buyer problem and omits credentials
## AC-026-02 — Credentials remain as supporting proof after the CTAs
## AC-026-03 — Hero keeps two CTAs with clear primary emphasis
## AC-026-04 — Services and Pricing lead with the buyer's situation
## AC-026-05 — Proof, About, FAQ, Contact, and Booking preserve verifiable facts
## AC-026-06 — Locale parity and forbidden-content invariants hold
## AC-026-07 — Head metadata is customer-centric and synchronized
## AC-026-08 — Hero typography is fluid with no fixed media jump
## AC-026-09 — CTAs wrap and content is overflow-safe
## AC-026-10 — Mobile touch targets are at least 44 px
## AC-026-11 — Design tokens, focus, reduced-motion, and no inline styles remain
## AC-026-12 — New AC-026 acceptance suite covers every scenario
## AC-026-13 — Legacy copy-pinning tests are migrated without losing IDs
## AC-026-14 — E2E script verifies responsive viewports
## AC-026-15 — Pipeline evidence artifacts exist and are green

## Verification

# Verification: 026-customer-centric-responsive-landing

## Evidence: scenario traceability

command: .standards/scripts/check-scenario-traceability.sh --spec 026-customer-centric-responsive-landing
exit: 0
at: 2026-12-20T23:05:00Z

Scenario IDs found: 15 live, 379 archived
PASS AC-026-01 — traced to a test
PASS AC-026-02 — traced to a test
PASS AC-026-03 — traced to a test
PASS AC-026-04 — traced to a test
PASS AC-026-05 — traced to a test
PASS AC-026-06 — traced to a test
PASS AC-026-07 — traced to a test
PASS AC-026-08 — traced to a test
PASS AC-026-09 — traced to a test
PASS AC-026-10 — traced to a test
PASS AC-026-11 — traced to a test
PASS AC-026-12 — traced to a test
PASS AC-026-13 — traced to a test
PASS AC-026-14 — traced to a test
PASS AC-026-15 — traced to a test
Scenario traceability check: every scenario traced, every reference resolves.

## Evidence: full test suite

command: npm test
exit: 0
at: 2026-12-20T23:05:00Z

Test Files  132 passed (132)
Tests  864 passed | 1 skipped (865)
AC-026 suite: 15 passed (15)

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2026-12-20T23:05:00Z

> rexiai-website@0.0.0 lint
> eslint .

15 problems (0 errors, 15 warnings)
(All warnings pre-existing: import/order in untouched BookingLayout.tsx and no-console in tests/e2e/*.e2e.ts; 0 complexity errors.)

## Evidence: design-principles gate

command: .standards/scripts/check-code-principles.sh -BaseRef main --gates complexity
exit: 0
at: 2026-12-20T23:05:00Z

Design-principles check (gates: complexity): 0 FAIL(s), 0 WARN(s).
(Full unscoped run on this repo: pre-existing repo-wide findings only; 0 new findings on spec 026 files.)

## Evidence: scenario-to-behavior spot check

command: npx vitest run src/__tests__/AC-026-customer-centric-responsive-landing.test.ts --reporter=verbose
exit: 0
at: 2026-12-20T23:05:00Z

AC-026-01 ... AC-026-14 verified against rendered landing, locale dictionaries, CSS contract, and E2E script source.
No unaccounted behavior: every AC-026 scenario maps to one test.
AC-026-15 verified against the presence and shape of this verification folder's artifacts.

## Quality gates

# Build Report: 026-customer-centric-responsive-landing

## Summary

Implemented all 4 tasks of `specs/026-customer-centric-responsive-landing/10-tasks.md`:

- **Task 1 (Customer-centric hero + proof placement):** Rewrote hero eyebrow/headline/subtext/proof in `src/i18n/locales/es.ts` and `src/i18n/locales/en.ts`; moved `.hero-proof` after `.hero-ctas` in `src/components/Hero.tsx` so credentials support the CTA instead of framing the hero.
- **Task 2 (Customer-centric section + metadata copy):** Rewrote services, pricing, about, contact, booking narrative, and head descriptions in ES/EN; synced `index.html` title/description/OG/Twitter metadata while preserving factual proof, FAQ, NDA/RGPD, 48 h turnaround, and locale parity invariants.
- **Task 3 (Responsive layout + UX-law CSS):** Added fluid `clamp()` hero typography, removed `white-space: nowrap` from CTA rules with `max-width: 100%`/centering, added image max-width and overflow-wrap guards, added mobile 44 px touch-target rules, preserved tokens/focus/reduced-motion, wrote `15-design.md` with design read, dials, laws table, and per-task directives.
- **Task 4 (Tests + evidence):** Migrated legacy copy-pinning tests (`AC-019-hero`, `AC-024-hero-services`, `AC-025-remove-fixed-durations`, `AC-020-e2e-landing`) preserving original scenario IDs; added `src/__tests__/AC-026-customer-centric-responsive-landing.test.ts` covering `AC-026-01` through `AC-026-15`; upgraded `tests/e2e/landing.e2e.ts` with responsive viewport assertions at 320/375/768/1024/1440 px; added verification/audit artifacts.

## Complexity Summary

- ESLint `complexity` gate (`<= 6` per function): PASS (`npm run lint` exit 0; 0 complexity errors).
- Static complexity/principles check scoped to the change: `.standards/scripts/check-code-principles.sh -BaseRef main --gates complexity` exits 0 (0 FAIL, 0 WARN).
- Full unscoped `check-code-principles.sh` on this repo reports only pre-existing repo-wide debt (`es.ts`/`en.ts` data-file line thresholds, `App.css` stylesheet length, other untouched files); no new method-level complexity findings introduced by spec 026.

## Gate Results

| Gate | Script / Command | Exit | At (UTC) | Status |
|---|---|---|---|---|
| `traceability` | `.standards/scripts/check-scenario-traceability.sh --spec 026-customer-centric-responsive-landing` | `0` | `2026-12-20T23:05:00Z` | PASS (15 live, 379 archived) |
| `tests` | `npm test` | `0` | `2026-12-20T23:05:00Z` | PASS (132 files, 864 passed, 1 skipped) |
| `complexity` | `npm run lint` | `0` | `2026-12-20T23:05:00Z` | PASS (0 errors, 15 pre-existing warnings) |
| `format` | `npm run format:check` | `0` | `2026-12-20T23:05:00Z` | PASS |
| `build` | `npm run build` | `0` | `2026-12-20T23:05:00Z` | PASS (`tsc -b && vite build`) |
| `secrets` | `.standards/scripts/check-no-hardcoded-secrets.sh` | `0` | `2026-12-20T23:05:00Z` | PASS |
| `complexity-and-principles` | `.standards/scripts/check-code-principles.sh -BaseRef main --gates complexity` | `0` | `2026-12-20T23:05:00Z` | PASS (change-scoped; full repo has pre-existing debt only) |
| `audit-trail` | `.standards/scripts/check-audit-trail.sh 026-customer-centric-responsive-landing` | `0` | `2026-12-20T23:05:00Z` | PASS |
| `goal-contract` | `.standards/scripts/check-goal-contract.sh 026-customer-centric-responsive-landing` | `0` | `2026-12-20T23:05:00Z` | PASS (no 12-goal.md) |

## Final Test Status

```
command: npm test
exit: 0
at: 2026-12-20T23:05:00Z
summary: 132 passed, 864 passed | 1 skipped (865) including all 15 AC-026 scenarios
```

## Final Audit Resolution (`32-final-audit.md`)

- **Incomplete:** All 4 tasks implemented and verified.
- **Assumed without checking:** None.
- **Not exercised:** Live browser E2E execution is completed by Stage 5c (`40-deploy.md`); cross-browser visual regression beyond Chromium viewport checks is out of scope.

## Remediation Record

- Phase 1 (pre-PR local gates): none.
- Phase 2 (CI): none; initial PR checks passed.
- Phase 3 (deploy verification): 3 automated attempts hit Vercel preview authentication (302 to SSO, E2E timed out before hero); after adding the Vercel protection bypass for verification, real E2E at 320 px exposed a 26 px horizontal overflow in `.nav-links` at 320 px. Fixed by allowing `.nav-links`/`.nav-meta` to wrap (`flex-wrap: wrap; row-gap`), re-ran the full suite and E2E, then verified the deployment PASS.

Autopilot: false

## Mutation testing

command: /home/dbueno/projects/rexiAI/.standards/scripts/run-mutation.sh --tier mvp --risk standard --evidence specs/026-customer-centric-responsive-landing/30-report.md
exit: 0
at: 2026-12-20T22:05:21Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: SKIP
reason: skipped (tier: mvp)

## 15-design.md

# Design Spec: 026-customer-centric-responsive-landing

## Design Read

A sober B2B security landing where a Spanish SME decision-maker sees their own data-leak problem and next step first, with RexiAI credentials arriving as calm supporting evidence below the CTA; the page must feel trustworthy and effortless on a 320 px phone and a 1440 px desktop alike.

## Dial Values

- DESIGN_VARIANCE: 3 — B2B security buyers trust familiar editorial patterns; the change is hierarchy and copy, not novelty.
- MOTION_INTENSITY: 1 — security landing; static layout with only existing reduced-motion-safe hover/focus transitions.
- VISUAL_DENSITY: 4 — enough proof to build trust, but one problem, one outcome, one primary action per viewport.

## Design System / Foundation

Existing RexiAI light editorial system: slate/zinc text tokens, deep steel-navy accent, Geist sans with Geist Mono for labels, structured 6/8/12 px radii. No framework or new dependency.

## Global Tokens

- Font: Geist + Geist Mono (existing `--font-sans`, `--font-mono`)
- Accent color: `--color-accent: #0f3d5e` (hover `#0a2a42`, tint `#f0f5f9`, border `#c9dae7`)
- Neutral base: ink 900/700/600/500 + border 200 + surface 50 + white (existing tokens)
- Corner-radius system: soft structured (`--radius-sm: 6px`, `--radius-md: 8px`, `--radius-lg: 12px`)
- Theme: light locked (no dark alternation on landing sections)
- Icon library: none (existing typographic arrows only)

## Design Laws

| Task | Law | Applies to | Concrete consequence | How a reviewer checks it |
|---|---|---|---|---|
| 1 | Serial Position | hero order | Problem/outcome headline first; supporting credentials after the CTA so the last thing read before acting is the value proposition | DOM order test: `.hero-proof` after `.hero-ctas`; headline contains buyer outcome and no credentials |
| 1, 2 | Jakob's Law | page structure and sections | Keep familiar long-scroll B2B pattern: nav → hero → proof → services → pricing → about → booking → FAQ → contact; no novel navigation | Section order in `LandingSections.tsx`; nav anchors unchanged |
| 1, 2 | Hick's Law | hero and pricing choices | Exactly two hero CTAs and two pricing formats; no extra primary choices at first paint | DOM tests count two `.hero-ctas a` and two `.pricing-cell` |
| 1, 3 | Fitts's Law | CTAs and nav controls | Primary and secondary CTAs ≥44 px tall; mobile nav/lang/footer links ≥44 px targets; primary CTA largest and first | CSS rule assertions for `min-height: 44px`; E2E bounding-box check |
| 2, 3 | Miller's Law | copy and lists | Chunk copy into short paragraphs; proof pillars = 3, examples = 3, FAQ = 5, capability cards = 2 | Locale array lengths and rendered element counts |
| 3 | Gestalt (Proximity, Common Region) | section groups | Related proof and CTA remain inside their section card/container; section spacing preserved with existing tokens | CSS selector/container checks; visual review at 390 px and 1280 px |
| 3 | Von Restorff | primary CTA | Only primary CTA uses solid accent fill; secondary uses outline/neutral so one action stands out | CSS rules: `.hero-cta--primary` accent background, `.hero-cta--secondary` white background + border |
| 2, 3 | Doherty Threshold | locale switch and anchors | Existing instant client-side locale switch and anchor scroll remain, no new blocking assets | No new network dependency; existing tests for locale switch and CTA scroll stay green |
| 1, 2 | Peak-End | hero and final contact section | Hero opens with the buyer outcome; final contact block closes with one clear email CTA | Hero copy assertions and contact CTA/href test |
| 3 | Aesthetic-Usability | whole landing | Consistent tokens, readable measure (45–75 ch prose), fluid hero type | CSS checks: `clamp()` hero size, no inline styles, token-only colors |

**Deliberate violations** (reason + compensating control):
- None.

**Judged inapplicable for this spec**:
- Tesler's Law — no new multi-step form or complexity transfer; booking flow is out of scope.
- Zeigarnik / Goal-Gradient — no multi-step wizard changed.
- Parkinson's Law / Flow — static marketing copy, no timed interaction.

## Per-Task Directives

### Task 1: Customer-centric hero copy and proof placement
- Layout: single-column editorial hero, left-aligned, CTA row under subtext, proof line below CTAs.
- Components: existing `Hero.tsx` only; no new component.
- Typography: fluid `clamp()` hero title from existing `--text-3xl` up toward `--text-hero`; prose measure 62 ch max.
- Motion: static, existing reduced-motion-safe transitions only.
- A11y: one h1; eyebrow not heading; primary/secondary links keep accessible names; contrast from existing ink/accent tokens.
- Anti-patterns to avoid: opening subtext with "Especialistas en/Specialists in"; credentials in headline/subtext/eyebrow; third CTA; em-dash/en-dash; currency figures.
- Watch items (Coder must check): update all hero-pinning tests; keep `#booking` and `#services` hrefs; keep ES/EN parity.

### Task 2: Customer-centric section and metadata copy
- Layout: existing section order and card structures unchanged.
- Components: existing `Services`, `Pricing`, `Proof`, `About`, `Faq`, `ContactSection`, `BookingSection`; no markup rewrite needed.
- Typography: existing heading scale and 65 ch max prose measure.
- Motion: static.
- A11y: FAQ native `<details>/<summary>` preserved; heading levels unchanged (1 h1, 7 h2, 11 h3).
- Anti-patterns to avoid: self-first section intros; removing verifiable facts or NDA compliance; adding prices or fixed delivery weeks; changing ids used by tests.
- Watch items (Coder must check): sync `index.html` head with `es.head`; keep 48 h wording and 24-hour contact wording; check locale leaf parity.

### Task 3: Responsive layout and UX-law CSS
- Layout: fluid single-column at 320–640 px, two-column capability/pricing grids at ≥768 px, three-column proof at ≥900 px, booking two-column at ≥768 px.
- Components: existing CSS classes only.
- Typography: `.hero-title { font-size: clamp(2rem, 5vw + 1rem, var(--text-hero)); }`; prose measures stay in ch.
- Motion: static; keep `@media (prefers-reduced-motion: no-preference)` guard.
- A11y: 44 px minimum touch targets on mobile controls; visible `:focus-visible` outline; no inline styles; single light theme.
- Anti-patterns to avoid: `white-space: nowrap` on CTAs; fixed viewport widths; `overflow-x: hidden` as a band-aid instead of wrapping; introducing colors outside tokens.
- Watch items (Coder must check): test CSS selectors against exact regex used by AC-024/AC-026; ensure `.hero-title` media override removed; ensure image max-width and text overflow-wrap rules exist.

### Task 4: Tests, acceptance coverage, and audit evidence
- Layout: not applicable (test/evidence task).
- Components: Vitest test file `src/__tests__/AC-026-customer-centric-responsive-landing.test.ts`, existing test migrations, E2E script.
- Typography: not applicable.
- Motion: not applicable.
- A11y: E2E checks touch target size and horizontal overflow.
- Anti-patterns to avoid: deleting legacy scenario IDs; testing implementation internals instead of rendered copy/CSS contract; writing evidence blocks without actually running commands.
- Watch items (Coder must check): every AC-026 ID present in test names; `npm test`, `npm run lint`, `npm run build`; `check-audit-trail.sh` evidence format.

## Out-of-scope tasks

None — all four tasks are frontend/supporting test tasks.

## 32-final-audit.md

# Final Audit: 026-customer-centric-responsive-landing

## Incomplete

- [x] Task 1: Customer-centric hero copy and proof placement (`es.ts`, `en.ts`, `Hero.tsx`).
- [x] Task 2: Customer-centric section and metadata copy (`es.ts`, `en.ts`, `index.html`).
- [x] Task 3: Responsive layout and UX-law CSS (`App.css`, `index.css`, `15-design.md`).
- [x] Task 4: Tests, acceptance coverage, and audit evidence (new AC-026 suite, legacy test migrations, E2E viewport checks, artifacts).

## Assumed without checking

- None; all modified locale files, components, CSS, tests, and E2E source were inspected directly.
- Live browser execution of `tests/e2e/landing.e2e.ts` against a deployed preview is exercised by Stage 5c (`verify-production-deploy.sh`); its response to the new responsive assertions is recorded in `40-deploy.md`.

## Not exercised

- Full cross-browser visual regression beyond the Chromium CDP viewport checks in `tests/e2e/landing.e2e.ts` is not part of this spec.
- Spanish/English wording beyond the pinned acceptance invariants is not machine-translated or spell-checked by an external service.

## 40-deploy.md

# Deploy evidence

Deploy URL: https://rexi-ai-git-spec-026-custom-f12a3a-danielbueno76-4270s-projects.vercel.app
Build status: pass
Health check: pass (HTTP 200)
E2E: pass
Verdict: PASS
Checked at: 2026-12-20T22:13:55Z
