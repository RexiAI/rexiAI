# AC-040-04: Update unit, acceptance, E2E tests, and funnel documentation

## AC-040-13 — E2E geo-routing script verifies `/result` navigation
Given `tests/e2e/geo-routing-and-legal.e2e.ts`
When inspecting the post-quiz navigation assertion
Then the script waits for `window.location.pathname.includes('/result')` (and not `'/resultado'`)

## AC-040-14 — Funnel documentation reflects canonical English URLs
Given `README.md` and `docs/migracion-quiz/02-cal-com-y-make.md`
When inspecting the documented local and production funnel URLs
Then `README.md` lists `/result` and `/thank-you` for local development
And `docs/migracion-quiz/02-cal-com-y-make.md` lists `https://www.rexi-ai.com/thank-you` as the Cal.com redirect URL

## AC-040-15 — Full test suite, lint, build, and design-principles checks pass
Given all renamed entrypoints, funnel modules, routes, redirects, and updated tests
When running `npm test -- --run`, `npm run lint`, `npm run build`, and `.standards/scripts/check-code-principles.sh`
Then every command exits with status 0 and zero test or lint failures
