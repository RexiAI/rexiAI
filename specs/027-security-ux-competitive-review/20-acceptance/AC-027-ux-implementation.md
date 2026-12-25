# AC-027 Task 8 — Landing/UI UX improvements from the competitive report

## AC-027-22 — UX report recommendations are traced to implementation or justified deferral
Given `docs/competitive-ux/03-competitive-report.md` and `docs/competitive-ux/04-ux-implementation.md`
When the implementation document is read
Then every Task 7 strategic recommendation and every `## 9. Current-Site UX Analysis` finding is listed with a status of `Implemented` or `Deferred — <justification>`
And every `Implemented` row names the changed repo-relative path(s) and acceptance test ID(s)
And every Priority 1 strategic recommendation is `Implemented`
And the implementation document and the competitive report cross-reference each other.

## AC-027-23 — UI changes follow 15-design.md and existing design tokens
Given the changed UI files under `src/`
When styles, components, and `15-design.md` are inspected
Then the UI uses the existing tokens in `src/index.css` (palette, spacing, radius, typography) without a new palette or runtime dependency
And no `style=` inline attribute is introduced in TSX
And layouts remain responsive from 320 px to 1440 px without horizontal overflow
And interactive controls keep `>= 44px` touch targets, visible `:focus-visible`, and `prefers-reduced-motion` handling
And headings remain semantic and ordered.

## AC-027-24 — UX changes preserve locale parity, copy invariants, and functional flows
Given the updated landing/UI
When locales, rendered flows, and tests are inspected
Then `src/i18n/locales/es.ts` and `src/i18n/locales/en.ts` keep identical shapes and translated non-empty leaves
And UI copy contains no legacy SMB terms, no em-dash/en-dash, and no public currency figures
And the primary CTA still targets `#booking`, nav/language switcher/legal links still work, booking widget and result views still render, and existing i18n/document-head behavior is intact
And Vitest/RTL acceptance tests cover the changed UI behavior and the existing suite passes
And no backend API contract is changed.
