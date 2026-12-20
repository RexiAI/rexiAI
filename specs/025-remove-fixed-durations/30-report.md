# Build Report: 025-remove-fixed-durations

## Summary

Implemented all 4 tasks of `specs/025-remove-fixed-durations/10-tasks.md`:

- **Task 1 (Hero & Services copy):** Updated `hero.subtext` and `services.capabilities[0].deliverable` in `src/i18n/locales/es.ts` and `src/i18n/locales/en.ts` to remove `10 días laborables` / `10 business days` promises and state fixed scope, price, and schedule agreed before work starts.
- **Task 2 (Pricing copy & 48 h unification):** Updated `pricing.intro`, `pricing.diagnostic` (`tag`, `figure`, `note`), and `pricing.implementation` (`tag`, `figure`, `note`) in `src/i18n/locales/es.ts` and `src/i18n/locales/en.ts` to replace `2 semanas` / `4-6 semanas` / `2 weeks` / `4-6 weeks` with closed-scope operating mode labels (`Solo lectura · Alcance cerrado`, `En producción · Alcance cerrado`, `Read-only · Closed scope`, `Production deployment · Closed scope`) and unify proposal turnaround to `48 h` / `48 hours` matching `booking`.
- **Task 3 (Locale invariants):** Verified ES/EN key parity, zero forbidden delivery durations, zero contradictory `24 h` / `24 hours` proposal turnarounds (preserving `es.contact.body`'s `24 horas laborables` email-reply SLA per `45-decisions.md`), zero em/en-dashes, zero public currency figures, NDA compliance, and zero layout/CSS edits.
- **Task 4 (Tests & E2E alignment):** Updated all 7 affected test files (`AC-011-booking-ui.test.tsx`, `AC-020-hero.test.ts`, `AC-020-pricing.test.ts`, `AC-020-e2e-landing.test.ts`, `AC-022-landing-copy.test.ts`, `AC-024-hero-services.test.ts`, `AC-024-pricing-proof.test.ts`) and `tests/e2e/landing.e2e.ts`, and added `src/__tests__/AC-025-remove-fixed-durations.test.ts` tracing `AC-025-01` through `AC-025-11`.

## Complexity Summary

- ESLint `complexity` gate (`<= 6` per function): **PASS** (`npm run lint` exited 0; 0 errors across all source and test files).
- Copy-only changes to `src/i18n/locales/{es,en}.ts` add 0 methods/functions; new helper functions in `src/__tests__/AC-025-remove-fixed-durations.test.ts` are concise and well within the `<= 6` cyclomatic complexity bound.

## Gate Results

| Gate | Script / Command | Exit | At (UTC) | Status |
|---|---|---|---|---|
| `traceability` | `bash .standards/scripts/check-scenario-traceability.sh --spec 025-remove-fixed-durations` | `0` | `2026-12-20T20:09:27Z` | PASS (11 live, 368 archived) |
| `complexity` | `npm run lint` | `0` | `2026-12-20T20:09:13Z` | PASS (0 errors, 15 pre-existing warnings) |
| `format` | `npm run format:check` | `0` | `2026-12-20T20:09:05Z` | PASS |
| `build` | `npm run build` | `0` | `2026-12-20T20:09:05Z` | PASS (`tsc -b && vite build`) |
| `secrets` | `bash .standards/scripts/check-no-hardcoded-secrets.sh` | `0` | `2026-12-20T20:09:33Z` | PASS |
| `complexity-and-principles` | `bash .standards/scripts/check-code-principles.sh` | `1` | `2026-12-20T20:09:28Z` | 0 new code FAILs on modified files (41 pre-existing repo-wide SRP/data-file/API FAILs; `es.ts` and `en.ts` are existing pure data dictionaries with 0 methods) |

## Final Test Status

```
command: npm test
exit: 0
at: 2026-12-20T20:09:12Z
summary: SUMMARY: mode=run exit=0 signal=1 log_lines=483 log=/tmp/pipeline/025-remove-fixed-durations-builder-full-test-suite.log (including all 11 AC-025-01..11 scenarios)
```

## Final Audit Resolution (`32-final-audit.md`)

- **Incomplete:** All 4 tasks (Tasks 1–4) implemented and verified green.
- **Assumed without checking:** None; all locale files, affected tests, and E2E script were read and verified directly before and after editing.
- **Not exercised:** Live browser execution of `tests/e2e/landing.e2e.ts` against a deployed preview URL is deferred to Stage 5c (`verify-production-deploy.sh`); its assertions are statically verified by `AC-020-e2e-landing.test.ts` and `AC-025-11`.

## Remediation Record

- Phase 1 (pre-PR local gates): none.
- Phase 2 (CI): none.
- Phase 3 (deploy): none.


## Mutation testing

command: .standards/scripts/run-mutation.sh --tier mvp --risk standard --evidence specs/025-remove-fixed-durations/30-report.md
exit: 0
at: 2026-12-20T20:11:08Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: SKIP
reason: skipped (tier: mvp)

Autopilot: true
Autopilot decisions: 1
