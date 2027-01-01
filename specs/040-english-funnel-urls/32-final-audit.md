# Final Audit — 040-english-funnel-urls

## Incomplete
- None yet (pre-implementation audit; all 4 tasks in `10-tasks.md` will be implemented and verified against `AC-040-01`…`AC-040-15`).

## Assumed without checking
- `src/funnel/quizPage.ts` is currently `OVER` the 150-line principles budget (`152/150` lines); changing `'/resultado'` to `'/result'` must not grow its line count.
- `README.md` and `docs/migracion-quiz/02-cal-com-y-make.md` are asserted by existing tests (`AC-035-41`, `AC-035-42`, `AC-035-45`) and will be updated together with those tests.
- `src/__tests__/AC-035-08-walkthrough-handoff.test.ts` reads `specs/035-migracion-template-ia-founders/30-report.md` (historical artifact); that historical report will not be edited.

## Not exercised
- Live Vercel production 301 redirect responses (`curl -I https://www.rexi-ai.com/resultado` and `/gracias`) cannot be exercised locally before deployment; verified structurally via `vercel.json` parsing and tests, and will be verified on deploy by stage 5c.
- Live headless-browser execution of `tests/e2e/geo-routing-and-legal.e2e.ts` against a deployed preview URL is deferred to post-PR deploy verification (stage 5c).
