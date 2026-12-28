# Builder Report — 034-entrega-fiable-embudo

## Summary

Implemented all 15 tasks of `034-entrega-fiable-embudo` in one builder pass (acceptance tests first, unit tests, minimum implementation, then structure and property tests):

1. **Task 1 — Delivery ledger schema and persistence abstraction:** `db/migrations/002-delivery-ledger.sql` creates `inbox_events`, `outbox_jobs` (house outbox schema, 8-topic CHECK, `UNIQUE (event_id, event_type)`, FK, partial index on `published_at IS NULL`, 7-day cleanup), `processed_events`, `booking_state`, `booking_transitions`; `api/_lib/delivery/` holds the `DeliveryStore` contract, deterministic in-memory adapter, parameterized Neon/Postgres adapter and `createDeliveryStoreFromEnv()` (null when `DATABASE_URL` is blank).
2. **Task 2 — Canonical quiz event id and atomic ingestion:** `canonicalQuizEventId` (UUID validation), `buildQuizJobs` (4 base topics + `crm.opportunity`/`meta.lead` only when `encaja: true`), `ingestQuizSubmission` with atomic inbox+jobs insert, replay idempotency and concurrent convergence.
3. **Task 3 — `/api/quiz-submit`:** async contract returning `202 { event_id }`, `400 INVALID_IDEMPOTENCY_KEY`/`INVALID_PAYLOAD`, `405`, `503 DELIVERY_STORE_NOT_CONFIGURED`/`DELIVERY_STORE_ERROR`, zero provider calls.
4. **Task 4 — Frontend idempotency:** `src/domain/idempotencyKey.ts` (UUID v4 with `getRandomValues` fallback), `postWebhook` `Idempotency-Key` header and 202-as-success, `persistAndDispatchQuiz` key generation, `usePendingIdempotencyKey` keeping the pending attempt's key across retries in the quiz flow and the no-encaja follow-up form.
5. **Task 5 — `/api/quiz-noencaja`:** same atomic contract, `kind: 'noencaja'`, only `email.operator` enqueued, no Resend import/call path.
6. **Task 6 — Outbox worker:** exported `MAX_ATTEMPTS=5`, `LEASE_SECONDS=60`, backoff 30s×2 cap 3600s + bounded jitter, `BATCH_SIZE=20`; `FOR UPDATE SKIP LOCKED` claim inside a transaction; lease/backoff/dead-letter/alert; expired leases count as failed attempts; independent channel jobs; 7-day `cleanupPublished`.
7. **Task 7 — Outbox cron:** `GET /api/cron/outbox` guarded by `CRON_SECRET` (fail closed, constant-time bearer compare), 405/401/503 codes, count-only response, Vercel cron `* * * * *`.
8. **Task 8 — Resend consumers:** visitor/operator consumers with stable `Idempotency-Key: <event_id>:visitor|operator`, dedup store short-circuit, classified errors, status-only logging (no PII/secrets/provider bodies).
9. **Task 9 — Airtable CRM consumers:** real template columns only, event-id/email lookups with encoded+escaped formulas, contact/opportunity/booking upserts, `CRM_NOT_CONFIGURED`, `CRM_CONTACT_NOT_FOUND`, safe classification and no PII in logs.
10. **Task 10 — Meta CAPI consumers:** `CompleteRegistration`/`Lead`/`Schedule` mapping with deterministic `event_id`, SHA-256 email/phone hashing, `fbp`/`fbc`/`event_source_url`, `action_source=website`, dedup key `meta:<event_name>:<event_id>`, token/PII never logged.
11. **Task 11 — Cal.com webhook:** POST-only, required `CAL_WEBHOOK_SECRET`, constant-time HMAC-SHA256 signature check over the raw body, payload validation, atomic persistence before `200 { ok, duplicate }`, stable `rexiai:calcom:<sha256-32>` event id.
12. **Task 12 — Booking state machine:** pure `planBookingTransition` resolver (scheduled/rescheduled/cancelled, stale/conflict/after-cancel rules, equal-version cancellation wins, cancellation terminal), transitions history, one `meta.schedule` per applied schedule/reschedule and `crm.booking` only on cancellation.
13. **Task 13 — Reconciliation sweep:** window `[now-7d, now+30d]` via cal.diy client, deterministic reconciliation event ids, synthetic cancel/reschedule corrections, idempotent second sweep, expired-lease recovery with release count, guarded `/api/cron/reconcile` + cron entry.
14. **Task 14 — Submission status API:** `/api/submissions/:id` per-channel states, ordered milestones, job traceability with allowlisted `last_error_code`, `Cache-Control: no-store`, no payload/PII/tokens/provider bodies, rewrite in `vercel.json`.
15. **Task 15 — Env, docs and Make retirement:** `.env.example` server-only variables with table defaults and deprecated Make note, README async flow docs, quiz handlers free of synchronous provider orchestration, stale synchronous tests removed/updated, outbox schema/relay/secrets gates green.

## Complexity & Principles Summary

- Largest new production file: `api/_lib/delivery/calReconciliation.ts` (146 lines); every new production file is under the 150-line / 15-method SRP bound and exposes at most 4 functions under `api/` (component-per-file gate).
- `principles-budget.sh --strict fce680703ff80c276b58edc06d3a0891e4a926ca`: exit 0 — no changed file over threshold and grown.
- ESLint (`npm run lint`, `complexity: [error, 6]`): 0 errors, 10 pre-existing warnings (e2e `console` and admin import-order warnings untouched).
- `check-code-principles.sh -BaseRef fce680703ff80c276b58edc06d3a0891e4a926ca`: 0 FAIL, 46 WARN — 36 WARNs are `return null` null-discipline hints (matching the existing parser/config pattern), 9 are import-block/SQL-boilerplate duplication false positives, 1 null-argument hint; all WARNs are documented review hints, none blocking.
- Property tests (production tier): `src/__tests__/PROP-034-delivery.test.ts` (fast-check) asserts canonical event id round-trip/rejection, job-topic set invariants, backoff bounds/monotonicity, booking-state validity + terminal cancellation, and `safeErrorCode` non-leakage; existing `PROP-033-visitor-email.test.ts` retained.
- `outbox.integration.test.ts` covers the house outbox required scenarios (atomic inbox+outbox write, relay publish + mark, consumer dedup).

## Gate Results

| Gate ID | Script / Command | Exit | At (UTC) | Status |
|---|---|---|---|---|
| `traceability` | `bash .standards/scripts/check-scenario-traceability.sh --spec 034-entrega-fiable-embudo` | `0` | `2026-12-28T17:06:48Z` | PASS — 86/86 live AC-034 scenarios traced, references resolve |
| `tests` | `npm test` | `0` | `2026-12-28T17:06:49Z` | PASS — 100 files, 528 tests |
| `complexity-and-principles` | `bash .standards/scripts/check-code-principles.sh -BaseRef fce680703ff80c276b58edc06d3a0891e4a926ca` | `0` | `2026-12-28T17:07:13Z` | PASS — 0 FAIL, 46 WARN |
| `complexity` | `npm run lint` | `0` | `2026-12-28T17:07:07Z` | PASS — 0 errors, 10 warnings |
| `principles-budget` | `bash .standards/scripts/principles-budget.sh --strict fce680703ff80c276b58edc06d3a0891e4a926ca` | `0` | `2026-12-28T17:08:18Z` | PASS — no changed file over threshold and grown |
| `secrets` | `bash .standards/scripts/check-no-hardcoded-secrets.sh` | `0` | `2026-12-28T17:08:22Z` | PASS |
| `outbox-schema` | `bash .standards/scripts/lint-outbox-schema.sh` | `0` | `2026-12-28T17:08:26Z` | PASS — all columns, partial index and cleanup present |
| `outbox-relay` | `bash .standards/scripts/check-outbox-relay.sh` | `0` | `2026-12-28T17:08:26Z` | PASS — relay + consumer dedup found |
| `build` | `npm run build` | `0` | `2026-12-28T17:07:31Z` | PASS |
| `format:check` | `npm run format:check` | `0` | `2026-12-28T17:07:37Z` | PASS — all matched files use Prettier style |
| `goal-contract` | `bash .standards/scripts/check-goal-contract.sh 034-entrega-fiable-embudo` | `0` | `2026-12-28T17:08:14Z` | PASS — no `12-goal.md` present |
| `audit-trail` | `bash .standards/scripts/check-audit-trail.sh 034-entrega-fiable-embudo` | `0` | `2026-12-28T17:08:14Z` | PASS — folder complete, 5 evidence blocks recorded |

## Final Test Status

```
command: npm test
exit: 0
at: 2026-12-28T17:06:49Z
Test Files  100 passed (100)
Tests       528 passed (528)
Duration    17.99s
```

## Final Audit Resolution

- **Incomplete:** none — all 15 tasks and 86 scenarios implemented and traced.
- **Assumed without checking:** Postgres/Neon adapter exercised via fake SQL client and static schemas only (no live DB); Airtable real columns and Vercel rewrite/cron routing verified from spec mapping and `vercel.json`, not live systems; `production` tier taken from `AGENTS_REXIAI.md`; branch remains `spec/033-make-crm-diagnostic-email` because the builder does not create/switch branches or commit — `scripts/open-spec-pr.sh` owns the `spec/034-entrega-fiable-embudo` branch precondition.
- **Not exercised:** live Resend/Airtable/Meta/Cal.com requests, real Neon locking, live Vercel cron/deploy (stage 5c), browser E2E of the retry flow, and mutation testing (stage 5a writes the `## Mutation testing` block).

## Remediation Record

- Phase 1 (pre-PR driver loop): none — the driver did not hand back a gate failure; all gates went green in this single builder pass (in-pass lint/format/structure adjustments were part of the pass, not driver remediation rounds).
- Phase 2 (post-PR CI): none.
- Phase 3 (deploy verification): none.
