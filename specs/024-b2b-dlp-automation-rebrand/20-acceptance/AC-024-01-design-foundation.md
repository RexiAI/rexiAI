# AC-024-01: B2B CSS design tokens, typography, and visual foundation

## AC-024-01 — Locked B2B palette, accent, and structured corner-radius tokens exist in index.css
Given the stylesheet `src/index.css`
When its `:root` custom properties are inspected
Then it defines the deep steel-navy accent `--color-accent: #0f3d5e` and hover `--color-accent-hover: #0a2a42`
And it defines the slate neutral ink and surface tokens (`--color-ink-900`, `--color-ink-600`, `--color-border-200`, `--color-surface-50`, `--color-white`)
And it defines the structured corner-radius tokens (`--radius-sm: 6px`, `--radius-md: 8px`, `--radius-lg: 12px`)

## AC-024-02 — Primary CTAs use the B2B accent token, structured radius, and 44px minimum touch target
Given the stylesheets `src/App.css` and `src/components/BookingWidget.css`
When the rules for `.hero-cta--primary`, `.hero-cta--secondary`, `.contact__cta`, `.booking-submit`, and `.faq__summary` are inspected
Then primary action buttons use `var(--color-accent)` background with `var(--color-white)` text and `var(--radius-md)` border radius (not `var(--radius-full)`)
And primary/secondary CTAs, submit buttons, and FAQ summaries enforce `min-height: 44px`
And interactive focus rings use `var(--color-accent)` on `:focus-visible`

## AC-024-03 — Reduced-motion guard and single light theme lock
Given the stylesheets `src/App.css` and `src/components/BookingWidget.css`
When animation, transition, and section background rules are inspected
Then every keyframe animation or transform transition is gated by `@media (prefers-reduced-motion: no-preference)` or disabled under `@media (prefers-reduced-motion: reduce)`
And no landing section switches to a dark-theme inverted background mid-page
