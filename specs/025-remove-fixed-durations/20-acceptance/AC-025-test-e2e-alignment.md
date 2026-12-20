# AC-025: Rendered landing, existing test suite, and E2E script alignment

## AC-025-09 — Rendered ES and EN landing pages display closed-scope operating mode labels and omit all fixed delivery durations
Given the landing page rendered in Spanish (`es`) and in English (`en`)
When inspecting the rendered `#hero`, `#services`, and `#pricing` sections
Then the Spanish landing renders `"Solo lectura · Alcance cerrado"`, `"En producción · Alcance cerrado"`, `"Formato 01 · Diagnóstico"`, `"Formato 02 · Ejecución"`, and `"48 h"`
And the English landing renders `"Read-only · Closed scope"`, `"Production deployment · Closed scope"`, `"Format 01 · Diagnostic"`, `"Format 02 · Execution"`, and `"48 hours"`
And neither rendered landing contains `"2 semanas"`, `"4-6 semanas"`, `"2 weeks"`, `"4-6 weeks"`, `"10 días laborables"`, `"10 business days"`, `/\b24\s*h\b/i`, or `/\b24\s*hours\b/i`

## AC-025-10 — Existing landing unit and acceptance test suites pass with updated closed-scope assertions
Given the updated test files `AC-011-booking-ui.test.tsx`, `AC-020-hero.test.ts`, `AC-020-pricing.test.ts`, `AC-020-e2e-landing.test.ts`, `AC-022-landing-copy.test.ts`, `AC-024-hero-services.test.ts`, and `AC-024-pricing-proof.test.ts`
When running the full Vitest test suite
Then every test passes with zero references to `"Duración: 2 semanas"`, `"Duración: 4-6 semanas"`, `"Duration: 2 weeks"`, `"Duration: 4-6 weeks"`, `"10 días laborables"`, or `"10 business days"` as expected landing copy

## AC-025-11 — E2E landing script asserts closed-scope mode labels in ES and EN instead of fixed week durations
Given `tests/e2e/landing.e2e.ts`
When inspecting the landing E2E assertions
Then it asserts `"Solo lectura · Alcance cerrado"` and `"En producción · Alcance cerrado"` on the ES landing
And it asserts `"Read-only · Closed scope"` and `"Production deployment · Closed scope"` on the EN landing
And it no longer asserts `"Duración: 2 semanas"`, `"Duración: 4-6 semanas"`, `"Duration: 2 weeks"`, or `"Duration: 4-6 weeks"` as required page text
