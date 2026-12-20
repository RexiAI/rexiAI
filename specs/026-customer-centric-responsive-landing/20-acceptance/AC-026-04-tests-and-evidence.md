# AC-026-04: Tests, acceptance coverage, and audit evidence

## AC-026-12 — New AC-026 acceptance suite covers every scenario

Given `src/__tests__/AC-026-customer-centric-responsive-landing.test.ts`
When the test names are inspected
Then every scenario ID `AC-026-01` through `AC-026-15` appears in at least one test name
And the suite passes under `npm test`

## AC-026-13 — Legacy copy-pinning tests are migrated without losing IDs

Given the listed legacy test files
When their source is inspected
Then they assert the new hero/section copy while each retains its original `AC-020`, `AC-022`, `AC-024`, and `AC-025` scenario IDs
And none of them expects the old `Especialistas en Microsoft 365 y Purview` or `Specialists in Microsoft 365 and Purview` hero subtext

## AC-026-14 — E2E script verifies responsive viewports

Given `tests/e2e/landing.e2e.ts`
When the script source is inspected
Then it checks viewports `320`, `375`, `768`, `1024`, and `1440`
And it asserts `document.documentElement.scrollWidth <= window.innerWidth` at each viewport
And it asserts the hero primary CTA bounding box is at least 44×44 px
And its ES/EN headline and eyebrow constants match the new locale copy

## AC-026-15 — Pipeline evidence artifacts exist and are green

Given `specs/026-customer-centric-responsive-landing/`
When the folder is checked
Then `25-verification.md` contains `## Evidence:` blocks with `command:`, `exit:`, `at:` and raw output for scenario traceability, full test suite, complexity gate, design-principles gate, and scenario-to-behavior spot check
And `30-report.md` records all gate results as PASS and remediation `none` or the actual phase/attempt count
And `32-final-audit.md` contains `## Incomplete`, `## Assumed without checking`, and `## Not exercised`
And `.standards/scripts/check-audit-trail.sh 026-customer-centric-responsive-landing` exits 0
