# 32 — Final audit (035-migracion-template-ia-founders)

Written before the first implementation fix; final status after all fixes and gates.

## Incomplete

- No Builder deliverable is incomplete: Task 1–8 code, tests, `30-report.md`,
  `25-verification.md` and the walkthrough evidence are present and green.
- `## Mutation testing` is intentionally absent: only
  `.standards/scripts/run-mutation.sh --evidence` writes it at stage 5a.
- `40-deploy.md` is intentionally absent: stage 5c writes it after the PR opens; the
  audit-trail gate tolerates its absence pre-5c.

## Assumed without checking

- Task 3 option labels: the human-gated table fixes question ids, keys, scores and
  flags, but not the option label copy; Spanish labels are written from the table and
  the funnel copy, editable in `src/funnel/quizQuestions.ts`.
- The template repository at `/tmp/quiz-diagnostico-template` is not present in
  this environment, so implementation follows `10-tasks.md` and `15-design.md`
  rather than reading the template files again.
- The 375×548 / 1280 px checks were verified with Google Chrome headless against the
  Vite dev server (`google-chrome --headless=new`, CDP metrics); results are recorded
  in `30-report.md §Comprobación de medidas`. Browser version is Chrome 155 on Linux;
  no device emulation beyond the 375×548 viewport was performed.

## Not exercised

- Real Cal.com embed network load, real Meta Pixel network request, and Vercel
  production deploy: tests and local measurements stub them and make no live network
  calls.
- Make legacy scenarios: this repository no longer calls Make (spec 034); only the
  handoff checklist in `docs/migracion-quiz/02-cal-com-y-make.md` references them.
- `tests/e2e/` browser files are not run by `npm test`; the changed routes and pages
  are covered by unit/DOM tests and the headless viewport checks instead.
