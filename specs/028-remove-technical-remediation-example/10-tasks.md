# Tasks: 028 — Remove "Remediación técnica" Before/After example

Design: skipped (no UI surface)

Copy/data-only change: the Services section already renders `services.examples`
as a list; removing one entry needs no layout, component, or CSS change.

Interpretation of the informal spec: the Services before→after example
`technical-remediation` ("Remediación técnica" / "Technical remediation") is
redundant with the first example `dlp-control` ("Control de datos (M365 / DLP)"),
so it is removed. "using worktree" means `/build` runs in a dedicated git
worktree on branch `spec/028-remove-technical-remediation-example`, not in the
main checkout.

---

## Task 1: Remove the `technical-remediation` example from ES and EN locales

**Acceptance file:** `20-acceptance/AC-028-remove-technical-remediation.md`

### Acceptance criteria
- `src/i18n/locales/es.ts` and `src/i18n/locales/en.ts`: `services.examples`
  ids equal exactly `['dlp-control', 'erp-operations']`, in that order.
- No entry in `services.examples` (ES or EN) has `trade` equal to
  `Remediación técnica` or `Technical remediation`.
- The remaining two entries (`dlp-control`, `erp-operations`) keep their current
  `trade`, `before`, and `after` strings unchanged, byte for byte.
- ES/EN locale parity holds (same keys, same example ids).
- `about.bio` (the sentence "remediación técnica" in the founder bio) is NOT
  changed — it is not a Services example.
- `src/components/Services.tsx` and `src/App.css` are not modified.

## Task 2: Render exactly two Before/After rows and update existing tests

**Acceptance file:** `20-acceptance/AC-028-services-render.md`

### Acceptance criteria
- Rendering the landing in `es` and `en`, `#services ol.examples li.example-row`
  count is 2; `.example-row__trade` texts are
  `['Control de datos (M365 / DLP)', 'Operación y ERP']` (ES) and
  `['Data control (M365 / DLP)', 'Operations & ERP']` (EN).
- No element in `#services` has `data-example="technical-remediation"`.
- Each remaining row still shows its before/after labels and the
  `aria-hidden="true"` arrow.
- Existing tests asserting 3 example rows or the `technical-remediation` id are
  updated to the 2-example list, preserving their scenario IDs verbatim:
  `AC-002-landing-content.test.tsx`, `AC-019-services.test.ts`,
  `AC-019-locale-parity.test.ts`, `AC-020-services.test.ts` (AC-020-08),
  `AC-022-landing-copy.test.ts`, `AC-024-hero-services.test.ts`
  (AC-024-12, AC-024-13), `AC-026-customer-centric-responsive-landing.test.ts`,
  `landing-020-units.test.ts`. Per `docs/TESTING.md §Tests That Encode a
  Defect`, the PR body lists each changed assertion and why (requested removal,
  not a regression).
- `tests/e2e/landing.e2e.ts` services-row check accepts 2 rows (if it asserts a
  count of 3).
- Full unit suite and lint pass.

## Open questions

- None blocking. Assumption to confirm at the human gate: "primer punto" =
  first Services example `dlp-control`, and the founder bio phrase stays.
