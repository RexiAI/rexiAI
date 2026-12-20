# Design Spec: 024-b2b-dlp-automation-rebrand

## Design Read
Reading this as: B2B cybersecurity DLP and secure automation consultancy landing redesign for Spanish SME IT Directors, CISOs, DPOs, and CEOs (25-250 employees), with a sober, high-trust technical-authority language, leaning toward native CSS custom properties, Swiss-technical editorial typography, and restrained static/subtle-transition precision.

## Dial Values
- DESIGN_VARIANCE: 5 — Structured B2B consultancy layout that departs from generic consumer/SMB centered-card templates via left-aligned editorial framing, 2-column integrated capability pairing, and a structured comparison matrix, while staying immediately scannable for risk-averse technical buyers.
- MOTION_INTENSITY: 2 — Enterprise security buyers read kinetic theatrics as agency fluff; motion is restricted to crisp 150-200ms hover/focus/disclosure transitions and the existing reduced-motion-gated booking confirmation fade.
- VISUAL_DENSITY: 5 — Balanced executive scannability: generous vertical breathing room between sections (`64-80px`), tight internal proximity within capability specs, Before/After pairs, and closed-scope pricing cards so a CISO or CEO parses the offer within 5 seconds.

## Design System / Foundation
Native CSS custom properties on the existing React 19 + Vite setup (`src/index.css`, `src/App.css`, `src/components/BookingWidget.css`, zero new CSS frameworks). Upgraded from the prior neutral-zinc SMB aesthetic to a Swiss-technical editorial B2B system: crisp slate/zinc surfaces, a single authoritative deep steel-navy accent, structured `8px` corners, hairline dividers, and `tabular-nums` pricing figures.

## Global Tokens
- Font: `Geist, system-ui, -apple-system, sans-serif` (weights 400, 500, 600, 700) + `Geist Mono, ui-monospace, monospace` (weights 400, 500) for technical labels
- Accent color: `#0f3d5e` (Deep Steel Navy; hover `#0a2a42`, subtle surface tint `#f0f5f9`, border tint `#c9dae7`)
- Neutral base: Slate/Zinc (`#0f172a` ink-900, `#334155` ink-700, `#475569` ink-600, `#64748b` ink-500, `#e2e8f0` border-200, `#f8fafc` surface-50, `#ffffff` surface-0)
- Corner-radius system: Soft `8px` (`--radius-sm: 6px` inputs/chips, `--radius-md: 8px` buttons/inner containers, `--radius-lg: 12px` outer cards — retiring `9999px` consumer pill buttons)
- Theme: `light` (locked across the full page; no inverted dark-section flips)
- Icon library: None required (native `<details>`/`<summary>` disclosure indicator + typographic/CSS geometry; if icons are added later, use `@phosphor-icons/react`, zero hand-rolled decorative SVGs)

## Design Laws

| Task | Law | Applies to | Concrete consequence | How a reviewer checks it |
|---|---|---|---|---|
| 1 | Fitts's | All interactive controls | Primary/secondary CTAs, submit buttons, and FAQ summaries enforce `min-height: 44px`; adjacent CTAs have `>= 12px` gap | Inspect computed CSS height and gap on mobile (390px) and desktop (1280px) |
| 1 | Gestalt (Prägnanz) | Page surface & focus system | Single light theme with one `--color-accent` (`#0f3d5e`) and one `2px solid var(--color-accent)` `focus-visible` ring across all controls | Tab through the full page and verify consistent ring and light surface |
| 3 | Hick's | Hero CTAs | Exactly 2 actions (1 filled primary `#booking`, 1 quiet outline `#services`); WhatsApp CTA deleted | Count anchors inside `#hero .hero-ctas` (must equal 2) |
| 3 | Von Restorff | Hero primary CTA | Only `.hero-cta--primary` carries `#0f3d5e` fill; `.hero-cta--secondary` is white with `#e2e8f0` border | Inspect Hero CTA computed backgrounds |
| 4 | Miller's | Services capabilities & Before/After | 2 integrated capability blocks (not a 6-item agency list) and 3 structured Before/After cases | Count `.capability-card` (2) and `.example-row` (3) |
| 4 | Gestalt (Proximity) | Before/After comparison rows | Internal cell gap (`4-12px`) is tighter than inter-row padding (`20px`) with bottom hairlines only between rows | Inspect `.example-row` padding vs. `.example-row__cell` gap |
| 5 | Von Restorff | Entry-point Pricing card | Diagnostic card (`3.000 € + IVA`) distinguished via `3px solid var(--color-accent)` top border and `--color-accent-tint` badge, while Implementation card remains neutral | Inspect `.pricing-cell--featured` vs. `.pricing-cell` styles |
| 5 | Hick's | Pricing options | Exactly 2 closed-scope cards plus 1 quiet posture-review callout; no tier matrix or monthly retainer toggle | Count `.pricing-cell` (2) and confirm absence of toggle controls |
| 6 | Miller's | Proof authority pillars | Exactly 3 factual pillars in a clean 3-column desktop / stacked mobile layout with crisp hairline top rules | Count `.proof__pillar` (3) and verify zero logo-wall clutter |
| 7 | Gestalt (Common Region) | About & Contact sections | About keeps a single left-aligned editorial column (`max-width: 65ch`); Contact uses a distinct `--color-surface-50` band to frame the final email fallback | Inspect `#about` max-width and `#contact` background token |
| 8 | Jakob's | FAQ disclosure & Booking flow | FAQ uses native `<details>`/`<summary>` keyboard disclosure; Booking preserves the familiar 2-column intro + calendar/slot widget | Keyboard-test Enter/Space on `<summary>` and verify 2-column desktop split |
| 8 | Doherty Threshold | Booking submit & slot loading | Button disables synchronously (`< 100ms`) with explicit in-flight text and `aria-busy` on card; CSS transitions stay `<= 200ms` | Inspect `BookingLayout` disabled/busy state and CSS transition durations |
| 8 | Tesler's | B2B qualification guidance | System absorbs calendar/slot complexity while surfacing the 3 irreducible B2B call inputs (company, headcount, M365 usage) in a compact callout | Verify `.booking-qualification` lists the 3 items without extra required form friction |

**Deliberate violations** (reason + compensating control):
- **No decorative hero photography / illustration** (departs from `design-taste-frontend §14` consumer "real images used" heuristic) — Enterprise B2B cybersecurity buyers (CISOs, DPOs, IT Directors) distrust stock-photo server rooms and fake div-based security dashboards. Compensating control: authoritative editorial typography (`44-48px` tight-tracking H1), crisp `#0f3d5e` primary CTA contrast, subtle surface elevation (`--color-surface-50`), and structured typographic grids across Services, Pricing, and Proof.

**Judged inapplicable for this spec** (so omissions are visible):
- **Serial Position (marquee/carousel)** — No carousel or long scrolling gallery exists on this landing page.
- **Zeigarnik / Goal-Gradient (multi-step progress bar)** — Booking is a single-view form, not a multi-page wizard; the 3-step list explains the consultation lifecycle rather than form completion percentage.
- **Parkinson's Law / Flow** — No timed tasks, onboarding tours, or modal interruptions exist.
- **Dark Mode Protocol (`§08`)** — Theme is locked to `light` across the full page per the B2B editorial technical-document aesthetic; no dark toggle is requested.

## Per-Task Directives

### Task 1: Upgrade CSS design tokens, typography, and B2B visual foundation
- Layout: Shared `max-width: 1120px` content container with `padding-inline: 24px` and consistent vertical rhythm (`padding-block: 64px` mobile, `80px` desktop).
- Components: `:root` token sheet in `src/index.css`, section primitives in `src/App.css`, form/card tokens in `src/components/BookingWidget.css`.
- Typography: `Geist` sans for display/body (`line-height: 1.1` on H1, `1.2` on H2, `1.6` on body, `max-width: 65ch` on prose); `Geist Mono` for eyebrows, Before/After labels, and card tags (`12-13px`, `letter-spacing: 0.06em`, uppercase).
- Motion: `transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease` on interactive controls; all transforms/animations wrapped in `@media (prefers-reduced-motion: no-preference)`.
- A11y: `#0f3d5e` on `#ffffff` (11.1:1) and `#ffffff` on `#0f3d5e` (11.1:1) exceed WCAG AAA; `#475569` on `#ffffff` (7.5:1) and `#475569` on `#f8fafc` (7.2:1) exceed WCAG AA; `focus-visible` uses `2px solid var(--color-accent)` with `2px` offset.
- Anti-patterns to avoid: No pure `#000000` black, no AI-purple/neon glows, no `9999px` pill CTAs on primary B2B buttons, no dark-mode section inversion mid-page.
- Watch items (Coder must check): Verify `BookingWidget.css` still compiles cleanly when old `--color-zinc-*` variables are mapped or replaced so no unstyled fallback appears.

### Task 3: Rebrand Hero section and B2B CTA hierarchy
- Layout: **Editorial Manifesto Hero** — left-aligned within a `max-width: 1120px` container (`max-width: 780px` text column) on desktop, clean vertical stack on mobile, fitting eyebrow + H1 + subtext + 2 CTAs above the fold at 390px and 1280px (`padding-top: 64px` desktop, `32px` mobile).
- Components: `<section id="hero" className="hero">` with `.hero-eyebrow`, `h1.hero-title`, `p.hero-subtext`, `.hero-ctas` (`a.hero-cta--primary` + `a.hero-cta--secondary`).
- Typography: Eyebrow `13px` uppercase `Geist Mono` in `--color-accent`; H1 `32px` mobile / `46px` desktop (`font-weight: 700`, `letter-spacing: -0.03em`, `line-height: 1.1`); subtext `16px` mobile / `18px` desktop (`--color-ink-600`, `max-width: 62ch`).
- Motion: Static layout; 150ms background/border hover transition on CTAs.
- A11y: Single `<h1>` on the page; eyebrow is `<p>`, not a heading; both CTAs `min-height: 44px` with `12px` gap.
- Anti-patterns to avoid: Zero WhatsApp button, zero version badges (`v2.0`, `BETA`), zero scroll cue text, zero fake div-based security dashboard mockup, zero em-dashes.
- Watch items (Coder must check): Confirm neither CTA wraps onto two lines at 1280px desktop and that the Hero passes the 5-second stranger test without overflow on 390px mobile.

### Task 4: Rebuild Services section with 2 integrated capabilities and 3 B2B Before/After cases
- Layout: **2-Column Capability Pairing + Structured Before/After Matrix** — vertical section header (H2 + thesis subtitle stacked, never split-header), followed by a 2-column `.capabilities-grid` (`1fr` mobile, `repeat(2, minmax(0, 1fr))` at `>= 768px`, `24px` gap), followed by the 3-row `.examples` comparison list with subtle `--color-surface-50` header/row structure.
- Components: `.capability-card` (title, problem solved, structured deliverable callout, optional CISSP backing metadata), `ol.examples` with `.example-row` (`h3.example-row__trade`, `.example-row__pair`, `.example-row__cell--before`, `.example-row__arrow`, `.example-row__cell--after`).
- Typography: H2 `28px` semibold; capability title `20px` semibold; deliverable label `12px` uppercase `Geist Mono`; Before/After labels `12px` uppercase `Geist Mono` (`--color-ink-500` for Before, `--color-accent` for After).
- Motion: Static.
- A11y: `.example-row__arrow` has `aria-hidden="true"`; Before and After labels are separate block/grid cells (`display: grid`), never inline spans inside text.
- Anti-patterns to avoid: Never a 3-column equal card grid, never a 6-item agency laundry list, never `border-t` + `border-b` double borders on every row.
- Watch items (Coder must check): Preserve `.example-row__cell` grid/flex layout across all breakpoints so `AC-022-01` wrap geometry stays intact.

### Task 5: Rebuild Pricing section with 2 closed-scope B2B cards and posture-review callout
- Layout: **Asymmetric-Emphasis 2-Column Closed-Scope Grid + Footer Callout** — stacked section heading + framing note, 2-column `.pricing-block` (`1fr` mobile, `repeat(2, minmax(0, 1fr))` at `>= 768px`, `24px` gap), followed by a full-width subtle `.pricing__callout` banner (`--color-surface-50`, `1px solid var(--color-border-200)`, `border-left: 3px solid var(--color-accent)`).
- Components: `.pricing-cell.pricing-cell--featured` (entry-point Diagnostic `3.000 € + IVA`, `border-top: 3px solid var(--color-accent)`), `.pricing-cell` (Custom Implementation/Automation from `7.500 € + IVA` + `1.500 €` credit), `.pricing__callout` (quarterly/biannual automated DLP posture reviews).
- Typography: `.pricing__figure` at `32px` bold with `font-variant-numeric: tabular-nums` and single text node (NBSP before `€`); tag badge `12px` uppercase `Geist Mono` (`--color-accent` on `--color-accent-tint` for Entry point).
- Motion: Static.
- A11y: Price figure stays a single text node so screen readers announce `3.000 € + IVA` cleanly; high contrast on badge and fineprint (`>= 4.5:1`).
- Anti-patterns to avoid: No 3-tier SaaS pricing table, no monthly/annual toggle, no `$` signs, no "Most Popular" consumer ribbon.
- Watch items (Coder must check): Keep `3.000\u00A0€`, `7.500\u00A0€`, and `1.500\u00A0€` exact so pricing guard tests pass cleanly in both locales.

### Task 6: Rebuild Proof section with 3 verifiable authority pillars (strict NDA)
- Layout: **Editorial Ruled 3-Column Pillar Strip** (stacked on mobile, `repeat(3, minmax(0, 1fr))` on desktop `>= 900px` with `border-top: 2px solid var(--color-ink-900)` hairline above each pillar instead of boxed cards).
- Components: `<section id="proof" className="proof">` with `h2.section-title` and `ol.proof__list` containing 3 `li.proof__pillar` items (`h3.proof__pillar-title` + `p.proof__pillar-body`).
- Typography: Pillar title `18px` semibold (`--color-ink-900`); body `15-16px` (`--color-ink-600`, `line-height: 1.6`).
- Motion: Static.
- A11y: Proper heading hierarchy (`h2` section title → `h3` pillar titles); semantic `<ol>` list.
- Anti-patterns to avoid: No fake client logo wall, no "Quietly trusted by" AI tell, no boxed 3-equal-cards template, no `tax-advisor` link, zero exposure of the technical partner's name, photo, or current employer.
- Watch items (Coder must check): Double-check both `es.ts` and `en.ts` Proof copy against the strict NDA prohibition before committing.

### Task 7: Update About and Contact sections for senior B2B engineering positioning
- Layout: **Editorial Single-Column Identity Block** for `#about` (`max-width: 68ch`, hairline top separator) and **Structured Surface Band** for `#contact` (`background: var(--color-surface-50)`, `border-top: 1px solid var(--color-border-200)`).
- Components: `About` (name, role, bio, location, inline email + GitHub links); `ContactSection` (H2, concise B2B body, primary `--color-accent` mailto CTA).
- Typography: Name `20px` semibold; role/location `14px` `--color-ink-600`; bio `16px` `line-height: 1.65`.
- Motion: Static; 150ms hover transition on links and CTA.
- A11y: Contact CTA `min-height: 44px`; email and GitHub links visibly underlined with `text-underline-offset: 3px`.
- Anti-patterns to avoid: No empty avatar/photo placeholder, no informal hobby bio ("pádel"), no duplicate CTA wording identical to Hero ("Solicitar diagnóstico inicial" vs. distinct corporate email CTA).
- Watch items (Coder must check): Keep `About` reading only its `dict` prop (`export function About({ dict }: { dict: Dictionary })`) and omit `.about__bio` if trimmed bio is empty.

### Task 8: Upgrade BookingSection (B2B qualification flow) and FAQ (5 B2B objections with native `<details>`)
- Layout: **2-Column Split Booking Layout** (`1fr` mobile, `minmax(0, 1fr) minmax(0, 1.05fr)` desktop `>= 768px`) with intro + 3-step flow + `.booking-qualification` callout on the left and `.booking-card` on the right; **Single-Column Native Disclosure Stack** for `#faq` (`max-width: 72ch`).
- Components: `BookingSection`, `BookingIntro`, `BookingSteps` (adds `.booking-qualification` callout box with `--color-surface-50` and `--color-border-200`), `Faq` (5 `<details className="faq__item">` with `<summary className="faq__summary">` and `<p className="faq__answer">`).
- Typography: Booking steps numbered cleanly (`14-15px`); FAQ summary `17-18px` semibold (`--color-ink-900`); FAQ answer `15-16px` (`--color-ink-600`, `line-height: 1.65`).
- Motion: Native `<details>` disclosure with subtle 150ms chevron/marker rotation (`prefers-reduced-motion: no-preference`); existing 200ms booking confirmation entrance preserved.
- A11y: `<summary>` is natively focusable and keyboard-operable (Enter/Space), `min-height: 44px`, custom CSS `+`/`-` or chevron indicator with `aria-hidden` or CSS `::after` so screen readers announce the question cleanly without stray glyphs.
- Anti-patterns to avoid: No generic "Step 1 / Step 2 / Step 3" prefix labels inside text (use semantic `<ol>` numbering and verb-led step labels); no JS-reimplemented accordion when native `<details>` works cleanly; no invented SLA percentages in FAQ answers.
- Watch items (Coder must check): Ensure `BookingSteps` still handles both `billingEnabled: true` and `billingEnabled: false` cleanly without flashing paid copy before `/api/config` resolves.

## Out-of-scope tasks
- **Task 2 (Document head metadata and `es_ES` / `en` locale dictionaries):** Pure metadata and copy data layer; no visual layout or component styling surface.
- **Task 9 (Landing acceptance, copy, and locale-parity test suite migration):** Automated test suite updates only; no production UI surface.
