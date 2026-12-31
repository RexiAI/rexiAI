# Design Spec: 039-legal-routes-cal-geo-routing-copy

## Design Read
A trust-first B2B cybersecurity funnel and landing surface whose regional routing and single-path booking CTA feel native to both Spain and Americas buyers without visual clutter or attribution leaks.

## Dial Values
- DESIGN_VARIANCE: 2 — Strict alignment with the existing RexiAI B2B light-theme system; incremental UI edits only, zero layout reinvention.
- MOTION_INTENSITY: 1 — Static, crisp transitions matching the existing funnel and landing pages; zero new animations or layout shifts.
- VISUAL_DENSITY: 4 — Spacious single-column quiz form and uncluttered single-CTA booking card so executives scan and act in seconds.

## Design System / Foundation
Existing RexiAI custom CSS design system (`src/index.css`, `src/funnel/funnel.css`, `src/funnel/funnelForms.css`) — no new CSS framework or component library needed.

## Global Tokens
- Font: Geist (`Geist, system-ui, -apple-system, sans-serif`), weights 400 / 600 / 700
- Accent color: `#0f3d5e` (Deep steel-navy `--color-accent` / `--accent`, hover `#0a2a42`)
- Neutral base: Slate/zinc (`#0f172a` ink-900, `#475569` ink-600, `#64748b` muted, `#e2e8f0` border, `#f8fafc` surface-50, `#ffffff` card)
- Corner-radius system: Soft `8px` (`--radius-md`) for inputs/buttons, `12px` (`--radius-lg`) for cards
- Theme: light (locked)
- Icon library: none (native HTML controls and text arrows matching existing funnel/landing)

## Design Laws

| Task | Law | Applies to | Concrete consequence | How a reviewer checks it |
|---|---|---|---|---|
| 3 | Fitts's | `#quiz-country` select control | Minimum `44px` height (`min-height: 44px`), full width (`width: 100%`), `16px` font size to prevent iOS zoom | Inspect `.funnel-select` computed height and font-size in DevTools at 375px and 1280px |
| 3 | Tesler's | country auto-detection + VPN override | System absorbs geo-detection from `/api/config` and phone prefix sync automatically, exposing a single pre-selected `<select>` only so VPN users can confirm/override without friction | Load `/quiz` with mocked `country: 'MX'`, confirm `#quiz-country` is pre-filled without extra clicks and can be changed in 1 interaction |
| 3 | Jakob's | `#quiz-country` placement inside `#quiz-form` | Standard native `<select>` styled identically to `.funnel-input` / `.funnel-select`, placed adjacent to the WhatsApp/phone field with explicit `<label for="quiz-country">` | Inspect DOM order and computed styles in `quiz.html` / `funnelForms.css` |
| 3 | Miller's | `#quiz-form` field count | Form remains 5 fields total (Name, Email, WhatsApp, Country, optional Company) — within the 5±2 chunk limit | Count visible `.funnel-field` groups inside `#quiz-form` |
| 3 | Gestalt (Proximity & Common Region) | `#quiz-form` field grouping | All contact inputs share the single `.funnel-card` container with uniform `12px` vertical gap (`gap: 12px`) and `4px` label-to-control gap | Inspect `.funnel-form` and `.funnel-field` gap tokens |
| 3 | Doherty Threshold | `/api/config` fetch on `/quiz` and `/` | Non-blocking async fetch with `3000ms` timeout and instant default (`'ES'`) so first paint never stalls behind network latency | Throttle `/api/config` to 5s in DevTools; verify quiz and hero render immediately |
| 6 | Hick's | `#booking` CTA card | Reduce choices from 2 competing buttons (`/quiz` vs direct Cal.com) to 1 primary CTA (`/quiz`), eliminating decision friction and attribution split | Count `<a>` / `<button>` elements inside `#booking .booking-cta-card__actions` — must equal 1 |
| 6 | Von Restorff | `#booking` primary CTA | Single high-contrast steel-navy (`#0f3d5e`) button stands out clearly inside `.booking-cta-card` with no competing secondary outline button | Visual check on `#booking` at desktop and mobile viewports |
| 6 | Fitts's | `#booking` primary CTA | Minimum `44px` tap height and comfortable horizontal padding matching existing `.booking-cta-card__primary` | Inspect computed bounding box height (`>= 44px`) |

**Deliberate violations** (reason + compensating control):
- None — all UI edits strictly reinforce existing usability laws.

**Judged inapplicable for this spec** (so omissions are visible):
- Peak-End / Goal-Gradient — quiz progress bar and `/resultado` / `/gracias` flow structure are unchanged by this spec.
- Aesthetic-Usability — no decorative styling changes; work is copy localization, single-CTA simplification, and one native form select.

## Per-Task Directives

### Task 3: Quiz contact form country selector/confirmation and persistence
- Layout: Single-column vertical stack inside existing `#form-screen` `.funnel-card` (`max-width: 620px`). Place `#quiz-country` `.funnel-field` directly after the WhatsApp `.funnel-field` (before optional Company) so country confirmation sits right next to the phone prefix.
- Components: Native `<label id="label-country" class="funnel-field__label" for="quiz-country">` + native `<select id="quiz-country" name="country" class="funnel-select">`. Reuse existing `.funnel-field` and `.funnel-select` classes without adding new CSS files.
- Typography: Label `13px` weight `600` (`--text`), select `16px` (`Geist`) to avoid mobile auto-zoom.
- Motion: static.
- A11y: Explicit `<label for="quiz-country">`, keyboard-navigable native `<select>`, contrast ratio >= 4.5:1 (`#0f172a` on `#ffffff` with `#e2e8f0` border and visible focus ring).
- Anti-patterns to avoid: Custom JS dropdown widgets, flag-only labels without country names, blocking form render while `/api/config` is pending, or overwriting a user's manual country selection when they edit the phone prefix.
- Watch items (Coder must check): Switching ES/EN via `#lang-switch` must translate `#label-country` and `<option>` labels while preserving `select.value`.

### Task 6: Country-aware hero & quiz copy localization and `#booking` single CTA cleanup
- Layout: Existing `#hero` centered/editorial stack and existing `#booking` two-column/stacked section (`src/components/Hero.tsx`, `src/components/BookingSection.tsx`). Removing `.booking-cta-card__secondary` leaves `.booking-cta-card__actions` cleanly aligned with a single primary link.
- Components: Existing `Hero` and `BookingSection` components; remove `DEFAULT_CAL_DIRECT_URL`, `resolveCalDirectUrl`, and the secondary `<a>` element from `BookingSection.tsx`.
- Typography: Unchanged token scale (`--text-xs` eyebrow, `--text-base` body). Ensure MX/US hero eyebrow and quiz `exigencia_normativa` option length stay equal to or shorter than the ES versions so line wrapping never worsens.
- Motion: static.
- A11y: Single primary CTA retains accessible text and contrast (`#ffffff` on `#0f3d5e`, >= 4.5:1). No layout shift when `/api/config` resolves for ES visitors (default state matches ES copy).
- Anti-patterns to avoid: Leaving dead CSS or unused `secondary` prop/copy keys in `BookingSection.tsx`; leaving any mention of `"horas manuales"` or `"ENS"`/`"NIS2"` in MX/US paths.
- Watch items (Coder must check): Check existing unit tests (`BookingSection` / `Hero` / `landing.e2e.ts`) that previously asserted the secondary Cal.com button or old body copy and update them cleanly to match the new single-CTA contract.

## Out-of-scope tasks
- Task 1 (Legal routes HTTP 200 in `vercel.json` / `src/funnel/routes.ts`) — routing/server config only; existing `<Privacy />` and `<LegalNotice />` layouts are untouched.
- Task 2 (`/api/config` geo header & env exposure + `useSiteConfig` hook) — backend endpoint and data hook only.
- Task 4 (`resolveCalendarEmbedUrl` & `buildCalendarConfig` URL routing) — URL resolution logic only; existing Cal.com embed container is untouched.
- Task 5 (`api/cal-webhook.ts` partner secret verification) — backend webhook handler only.
- Task 7 (`tests/e2e/geo-routing-and-legal.e2e.ts`) — E2E test script only.
