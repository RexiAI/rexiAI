# Builder Report — 039-legal-routes-cal-geo-routing-copy

## Summary
Implemented all 7 tasks for spec `039-legal-routes-cal-geo-routing-copy`:
1. **Legal routes HTTP 200**: Added explicit `/privacy`, `/privacidad`, `/legal`, `/aviso-legal` → `/index.html` rewrites in `vercel.json` (ahead of catch-all, after `/api/*`) and `src/funnel/routes.ts`.
2. **`/api/config` geo & calendar URL map**: Updated `api/config.ts` to read `x-vercel-ip-country` (fallback `'ES'`), sanitize `CALENDAR_URLS_BY_COUNTRY` and `CALENDAR_URL_DEFAULT` via `toSafeHttpsUrl`, and set `Cache-Control: private, no-store` + `Vary: x-vercel-ip-country`; extended `src/hooks/useSiteConfig.ts` and documented server-only env vars in `.env.example`.
3. **Quiz country selector & persistence**: Added `#quiz-country` to `quiz.html`, localized ES/EN labels in `src/i18n/quizMessagesEs.ts`, `src/i18n/quizMessagesEn.ts`, and `src/funnel/quizPageI18n.ts`, created `src/funnel/siteConfigClient.ts` and `src/funnel/quizCountry.ts` for `/api/config` hydration and phone-prefix sync preserving manual override, and persisted `country` in `FunnelStoredResult` and `buildQuizPayload`.
4. **Dynamic Cal.com geo-routing on `/resultado`**: Exported generic `resolveCalendarEmbedUrl` in `src/funnel/config.ts`, extracted `src/funnel/calLoader.ts` so `src/funnel/calendarEmbed.ts` dropped from 156/150 (OVER) to 104/150 (OK), updated `buildCalendarConfig(result, calendarEmbedUrl)` and `src/funnel/resultadoPage.ts` to prefer `result.country || siteConfig.country || 'ES'`.
5. **Multi-secret Cal.com webhook**: Updated `api/cal-webhook.ts` to accept HMAC-SHA256 signatures from `CAL_WEBHOOK_SECRET` or comma-separated `CAL_WEBHOOK_SECRETS` in constant time, returning 503 only when no secret is configured, and documented `CAL_WEBHOOK_SECRETS` in `.env.example`.
6. **Country-aware copy & `#booking` single CTA**: Created `src/domain/regionalCopy.ts` to omit Spain geography in `Hero` eyebrow and `ENS`/`NIS2` in quiz `normativa_brechas` for `MX`/`US` visitors (ES/EN), and cleaned up `src/components/BookingSection.tsx` and `src/styles/booking.css` to remove legacy manual-hours copy and the secondary direct Cal.com button.
7. **E2E verification**: Added zero-dependency Node CDP E2E script `tests/e2e/geo-routing-and-legal.e2e.ts` covering `/privacy`, `/legal`, `/aviso-legal` HTTP 200 + headings and simulated `ES`, `MX`, `US`, and `CO` fallback journeys.

## Complexity and Principles Budget
- ESLint `complexity` (≤6): 0 errors across all production and test files (`npm run lint` exit 0).
- `scripts/principles-budget.sh --strict`: exit 0. No OVER file grew; `src/funnel/calendarEmbed.ts` reduced from 156/150 (OVER) to 104/150 (OK) by extracting `src/funnel/calLoader.ts`.
- Property tests (`fast-check`): added for `/api/config` header/map sanitization (`AC-039-02`) and `resolveCalendarEmbedUrl` HTTPS invariant (`AC-039-04`).

## Gate Results

| Gate ID | Script / Command | Exit | At (UTC) | Status |
|---|---|---|---|---|
| `traceability` | `bash .standards/scripts/check-scenario-traceability.sh --spec 039-legal-routes-cal-geo-routing-copy` | 0 | 2026-12-31T18:20:22Z | PASS |
| `complexity-and-principles` | `bash .standards/scripts/check-code-principles.sh -BaseRef main` | 0 | 2026-12-31T18:20:11Z | PASS |
| `secrets` | `bash .standards/scripts/check-no-hardcoded-secrets.sh` | 0 | 2026-12-31T18:18:55Z | PASS |
| `lint` | `npm run lint` | 0 | 2026-12-31T18:19:51Z | PASS |
| `build` | `npm run build` | 0 | 2026-12-31T18:19:51Z | PASS |
| `tests` | `npm test` | 0 | 2026-12-31T18:20:04Z | PASS |

## Final Test Status
- command: `npm test`
- exit: `0`
- at: `2026-12-31T18:20:04Z`
- summary: `SUMMARY: mode=run exit=0 signal=1 log_lines=414 log=/tmp/pipeline-039-tests.log`

## Final Audit Resolution (`32-final-audit.md`)
- **Incomplete**: All 7 tasks resolved.
- **Assumed without checking**: Existing tests referencing the removed secondary Cal.com CTA (`AC-024-design-foundation`, `AC-024-about-booking-faq`, `AC-030-05-routing-ctas`), `/api/config` response shape (`config-api`), `resolveFunnelRoute` legal paths (`AC-035-07`), `buildQuizPayload` `country` field (`AC-035-04`, `AC-037-05`), and async `/api/config` hydration in `initResultadoPage` (`AC-035-05`, `AC-036`) were inspected and updated to match the spec 039 contracts. Production Vercel env vars remain ops-side configuration outside code scope.
- **Not exercised**: Live Vercel edge header injection and live Cal.com partner webhook delivery are verified via deterministic unit/acceptance tests and CDP E2E interception.

## Remediation Record
- Phase 1: none (all local gates green on initial Builder pass)
- Phase 2: none
- Phase 3: none

## Mutation testing

command: .standards/scripts/run-mutation.sh --tier mvp --risk standard --evidence specs/039-legal-routes-cal-geo-routing-copy/30-report.md
exit: 0
at: 2026-12-31T18:21:38Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: SKIP
reason: skipped (tier: mvp)
