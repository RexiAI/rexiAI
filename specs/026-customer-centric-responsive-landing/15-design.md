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
