# AC-024-09: Landing acceptance, copy, and locale-parity test suite migration

## AC-024-26 — All legacy landing tests are migrated to B2B assertions while preserving archived scenario IDs
Given the repository test suite under `src/__tests__/` and `tests/e2e/landing.e2e.ts`
When `npm test` and `.standards/scripts/check-scenario-traceability.sh --spec 024-b2b-dlp-automation-rebrand` are executed
Then all Vitest test suites pass with exit code 0
And every `AC-024-01` through `AC-024-27` scenario ID is traced to a real test (Check 1 passes)
And every referenced archived scenario ID (`AC-002-*`, `AC-019-*`, `AC-020-*`, `AC-022-*`) still resolves cleanly (Check 2 passes)

## AC-024-27 — Lint and production build succeed cleanly after rebrand and UX/UI upgrade
Given the updated codebase after Tasks 1 through 9
When `npm run lint` and `npm run build` are executed
Then both commands exit with code 0 and zero TypeScript or ESLint errors
