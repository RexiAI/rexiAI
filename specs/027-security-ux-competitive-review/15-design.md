# Design Spec: 027-security-ux-competitive-review

## Design Read
A senior B2B cybersecurity consultancy landing page that lets a skeptical Spanish IT director or CEO verify credibility, understand the closed-scope offer, and book a 30-minute technical call in one scan, feeling calm engineering authority rather than startup marketing.

## Dial Values
- DESIGN_VARIANCE: 4 — keep the familiar B2B consultancy order and controls (Jakob's Law), but use Swiss-technical editorial composition and clearer hierarchy so it does not read as a generic template.
- MOTION_INTENSITY: 2 — trust-critical B2B buyers need calm, predictable interaction: only focus, hover, disclosure, and short state transitions; no decorative animation or scroll effects.
- VISUAL_DENSITY: 4 — show enough proof and offer detail to be credible in one viewport, while keeping prose measure readable and section spacing generous.

## Design System / Foundation
Existing React + Vite + plain CSS landing architecture with the locked light-theme token system in `src/index.css` and `src/App.css`. Swiss-technical B2B editorial aesthetic: high-contrast typography, restrained steel-navy accent, structured cards, and native disclosure controls. No UI framework or new runtime dependency.

## Global Tokens
- Font: Geist (`--font-sans`) for body and headings, Geist Mono (`--font-mono`) for eyebrows, labels, figures, and metadata; weights 400/500/600/700.
- Accent color: deep steel navy `#0f3d5e` (`--color-accent`), hover `#0a2a42` (`--color-accent-hover`), tint `#f0f5f9`, border `#c9dae7`.
- Neutral base: slate/zinc ink and surface scale (`#0f172a` ink-900 through `#f8fafc` surface-50, `#ffffff` page).
- Corner-radius system: soft `8px` (`--radius-md`) for controls and cards, `6px` (`--radius-sm`) for badges, `12px` (`--radius-lg`) for large cards; no pill buttons.
- Theme: light locked (existing tokens; no inverted dark sections).
- Icon library: Tabler inline SVG subset (1.5px stroke, 16/20px, `aria-hidden` when decorative); no npm icon dependency.

## Design Laws

| Task | Law | Applies to | Concrete consequence | How a reviewer checks it |
|---|---|---|---|---|
| 8 | Fitts's | hero CTAs, nav, pricing CTAs, FAQ summaries, booking controls | Interactive controls have `min-height: 44px` (primary/secondary CTAs, buttons, summaries); primary CTA is the largest/strongest target and sits with at least `16px` gap from secondary actions | measure computed target boxes in RTL/Playwright at 320/768/1440px |
| 8 | Hick's | hero decision point, each section's CTA, pricing, FAQ | Hero shows at most 2 CTAs with one primary; each section has one primary action; pricing presents only 2 formats; FAQ uses progressive disclosure via native `<details>` | count rendered CTAs/links per section and inspect DOM/visual hierarchy |
| 8 | Miller's | proof pillars, services capabilities, FAQ, nav | Group content into at most 3 proof pillars, 2 capability cards, 5 FAQ items, 4 nav links; split long section copy into short labeled blocks | count rendered items per group and inspect prose measure (`45-75ch`) |
| 8 | Jakob's | whole page, nav, forms, disclosures | Keep the familiar B2B sequence (hero → proof → services → pricing → about → booking → FAQ → contact), standard links/buttons, native `<details>` FAQ, sticky nav, and visible language switcher | compare section order and controls to established landing patterns; keyboard smoke test |
| 8 | Doherty | booking submit, availability, language switch | Any action affected by a network call shows a visible pending/progress or disabled state immediately; state changes target under `400ms` perceived response with skeletons/pending labels where a round-trip exceeds it | throttle network, trigger submit/language switch, observe pending state within 400ms |
| 8 | Tesler's | booking flow and B2B qualification | The system absorbs complexity: 3-step booking flow, pre-booking qualification guidance, inline helper/error text, and only essential fields remain visible; the user does not configure system internals | walk the booking flow and count required fields/decisions and helper/error coverage |
| 8 | Gestalt (Proximity, Common Region, Prägnanz) | hero proof, pricing cards, proof pillars, FAQ | Related evidence/CTA live in the same region with consistent spacing tokens; the 2 pricing formats are distinct cards; headings visibly bind their sections | inspect spacing within vs between groups and card boundaries in the built UI |
| 8 | Von Restorff | primary CTA and featured pricing card | Exactly one accent-filled primary CTA per view/section, and one featured pricing card with accent border/tint; secondary actions are outline/neutral | count accent-filled controls per section and compare visual weight |
| 8 | Serial Position | section order, proof list, closing CTA | Hero leads with value proposition and primary CTA; credentials appear as supporting proof; strongest proof pillar anchors the first/last position in the 3-pillar list; the page closes with the single contact/booking action | inspect rendered section order and list order in DOM/screenshot |
| 8 | Peak-End | booking result/confirmation and final contact section | Confirmation/result state is clear, calm, and states the next step; the final contact section ends on one clear ask without dead-end links | complete a booking/result smoke flow and inspect the final viewport/contact region |
| 8 | Aesthetic-Usability | all landing surfaces | Use only existing tokens, consistent spacing scale, WCAG AA contrast, no clutter; fix any usability defect before cosmetic polish | inspect CSS token usage, contrast checks, and section screenshots |

**Deliberate violations** (reason + compensating control):
- None — no core law is deliberately violated.

**Judged inapplicable for this spec** (so omissions are visible):
- Parkinson's Law — no time-boxed task or scarcity countdown exists on this page.
- Flow — the landing is a scan-and-book surface, not a continuous immersive task.
- Choice Overload — Hick's Law already governs the small choice set; no separate overload surface exists.

## Per-Task Directives

### Task 8: Implement landing/UI UX improvements from the competitive report
- Layout: Swiss-technical single-column editorial layout with the existing `1120px` max-width; preserve section order and responsive stacking; hero follows eyebrow → H1 → subtext → CTA row → proof strip; pricing/services use 1-column mobile and 2-column desktop grids; FAQ uses native `<details>`.
- Components: reuse existing `Hero`, `Proof`, `Services`, `Pricing`, `About`, `BookingSection`, `Faq`, `ContactSection`, `Nav`, `Footer`, `LanguageSwitcher`; no new UI framework or icon package; inline Tabler SVG subset only where it improves scan.
- Typography: keep existing fluid hero `clamp(...)`, section-title and mono-label hierarchy; limit prose to `65ch` (readable `45-75ch`); keep body `16px` minimum and line-height ~1.6; no new webfont files.
- Color and tokens: use only `src/index.css` tokens; text contrast `>= 4.5:1` for normal text and `>= 3:1` for large text/controls; primary CTA `--color-accent` with white text; focus ring `2px solid var(--color-accent)` with `outline-offset: 2px`.
- Motion: static by default; only short opacity/transform/color transitions (`<= 200ms`); all motion gated by `prefers-reduced-motion: reduce`; no parallax, scroll-jacking, auto-carousel, or looping animation.
- A11y: WCAG 2.1 AA, semantic landmarks/heading order, skip link, keyboard reachability, accessible names, visible focus, language switch updates document language, `>= 44px` touch targets, no horizontal overflow from `320px` to `1440px`.
- Anti-patterns to avoid: dark-mode inversion mid-page, neon/gradient/glow SaaS styling, 3D/blob illustrations, multiple competing accent CTAs, generic AI marketing copy, badge/logo wall clutter, carousels, a modal gate before booking, inline `style=` attributes, new palette colors, new runtime dependencies.
- Watch items (Coder must check): run existing Vitest/RTL and formatting/lint gates; preserve ES/EN locale parity, no em-dash/en-dash or public currency figures; keep existing AC-019/020/024/025/026 behavior green; do not break booking/result/legal routes; keep `docs/competitive-ux/04-ux-implementation.md` traceable to `03-competitive-report.md`.

## Out-of-scope tasks
Tasks 1-7 and 9 have no frontend surface: security review and live probing, API security remediation, Stripe webhook fail-closed handling, CI/CD pinning and scanning, competitive research/benchmark/report analysis, and security finding closure. Task 8 is the only frontend task.
