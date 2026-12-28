# 034 — Entrega fiable del embudo: tasks

Source: `specs/034-entrega-fiable-embudo/00-informal.md`.
Scenario IDs: `AC-034-01`..`AC-034-86`, one file per task in `20-acceptance/`.
Design: skipped (no UI surface)
Goal contract: omitted — no yes/no verifier command exists on the base branch (no `goal-verify*` script is checked in); this spec uses SDD.

This task list and `20-acceptance/` are the only inputs the Builder may reason from. The scope implemented here is this repository (RexiAI quiz API). `cuadra-web` carries the same informal brief as its own spec folder in that repo and needs the equivalent contract with brand `cuadra`; cross-repo parity is recorded in Open questions.

## Architecture and fixed contracts

**Persistence.** PostgreSQL through the existing `@neondatabase/serverless` dependency and `DATABASE_URL`. A small transactional ledger plus a durable outbox live in `db/migrations/002-delivery-ledger.sql`. All state changes go through a persistence abstraction under `api/_lib/delivery/` with two adapters: a Neon/Postgres adapter (parameterized SQL only, transaction support, `SELECT ... FOR UPDATE SKIP LOCKED` claims) and an in-memory adapter used by tests without `DATABASE_URL` or any external credentials.

**Routes added or changed.**

| Route | Method | Contract |
|---|---|---|
| `/api/quiz-submit` | POST | Requires `Idempotency-Key` UUID header. Validates the existing quiz payload, atomically writes inbox + outbox, returns `202 { event_id }`. No Resend, Make, Airtable or Meta call in the request path. |
| `/api/quiz-noencaja` | POST | Same header and atomic write contract, enqueues only `email.operator`, returns `202 { event_id }`. |
| `/api/cal-webhook` | POST | Validates HMAC when configured, persists the Cal.com event and applies the booking state machine in one transaction, returns `200 { ok: true }` only after commit. |
| `/api/submissions/:id` | GET | Per-channel delivery state and traceability for one `event_id`; never returns payload, PII, tokens or provider bodies. |
| `/api/cron/outbox` | GET | cron-job.org entry point (`CRON_SECRET`), claims and processes one outbox batch every minute. |
| `/api/cron/reconcile` | GET | cron-job.org entry point (`CRON_SECRET`), reconciles recent Cal.com bookings and recovers stuck outbox work hourly. |

**Canonical event ids.**

- Quiz and no-encaja submissions: `rexiai:quiz:<uuid>` where `<uuid>` is the validated `Idempotency-Key`. The inbox row records `kind` (`quiz` or `noencaja`) separately.
- Cal.com events: `rexiai:calcom:<sha256>` where the hash is the first 32 hex chars of SHA-256 over the canonical JSON array `[triggerEvent, uid, createdAt, startTime]`.

**Outbox topics (`event_type`) and provider idempotency.**

| Topic | Enqueued when | Provider idempotency |
|---|---|---|
| `email.visitor` | valid `quiz` submission | Resend `Idempotency-Key: <event_id>:visitor` |
| `email.operator` | valid `quiz` or `noencaja` submission | Resend `Idempotency-Key: <event_id>:operator` |
| `crm.contact` | valid `quiz` submission | Airtable upsert by `Quiz Event ID = <event_id>` |
| `crm.opportunity` | valid `quiz` submission with `encaja: true` | Airtable upsert by `Source Event ID = <event_id>` |
| `meta.complete` | valid `quiz` submission | CAPI `CompleteRegistration` + `event_id = <event_id>` |
| `meta.lead` | valid `quiz` submission with `encaja: true` | CAPI `Lead` + `event_id = <event_id>` |
| `meta.schedule` | Cal.com event applied as `scheduled` or `rescheduled` | CAPI `Schedule` + `event_id = <applied version event_id>` |
| `crm.booking` | Cal.com event applied as `scheduled`, `rescheduled` or `cancelled` | Airtable Contact update matched by `Email` |

`noencaja` enqueues no CRM or Meta work. Cancellation never emits a negative `Schedule`; it enqueues `crm.booking` only. The optional "custom exclusion audience" from the brief is not implemented (no audience configuration exists); see Open questions.

**Worker constants (exported, injectable clock and RNG for deterministic tests).** `MAX_ATTEMPTS = 5`, `LEASE_SECONDS = 60`, `BACKOFF_BASE_SECONDS = 30`, `BACKOFF_FACTOR = 2`, `BACKOFF_CAP_SECONDS = 3600`, `BATCH_SIZE = 20`. Backoff delay for failure number `n` is `min(BACKOFF_CAP_SECONDS, BACKOFF_BASE_SECONDS * 2 ** (n - 1))` plus bounded jitter in `[0, min(delay, 300)]`; tests inject `random = () => 0` for exact assertions.

**Environment variables.** Existing: `DATABASE_URL`, `RESEND_API_KEY`, `RESEND_FROM`/`EMAIL_FROM`, `OPERATOR_EMAIL`/`EMAIL_TO`, `META_PIXEL_ID`, `CALDIY_API_URL`, `CALDIY_API_KEY`, `VITE_LEGAL_EMAIL`. New or restored: `CRON_SECRET`, `CAL_WEBHOOK_SECRET`, `AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID`, `AIRTABLE_CONTACTS_TABLE` (default `Contacts`), `AIRTABLE_OPPORTUNITIES_TABLE` (default `Opportunities`), `META_CAPI_TOKEN` (restored for the worker), `OUTBOX_ALERT_WEBHOOK_URL` (optional). `MAKE_QUIZ_WEBHOOK_URL` is no longer called by quiz endpoints and is documented as deprecated for the quiz path.

**Quality constraints across all tasks.** Cyclomatic complexity ≤ 6 per function; small pure helpers; no hardcoded secrets, PII, tokens, webhook URLs, provider error bodies or raw payloads in logs or response bodies; `npm run lint`, `npm run test` and `npm run build` green; outbox schema lint and relay gate green; no live external network calls in tests — adapters are doubles.

## Task 1 — Delivery ledger schema and persistence abstraction

Scope: `db/migrations/002-delivery-ledger.sql`, `api/_lib/delivery/types.ts`, `api/_lib/delivery/store.ts` (interface), `api/_lib/delivery/postgresStore.ts`, `api/_lib/delivery/memoryStore.ts`, `api/_lib/delivery/dedupStore.ts`.

Acceptance criteria:

- The migration creates `inbox_events`, `outbox_jobs`, `processed_events`, `booking_state` and `booking_transitions` with `IF NOT EXISTS` and the constraints listed below.
- `inbox_events`: `event_id` text PRIMARY KEY, `kind` with CHECK in `('quiz','noencaja','calcom','reconciliation')`, `brand` text NOT NULL, `payload` jsonb NOT NULL, `trigger_event`, `booking_uid`, `start_time`, `source_created_at`, `received_at` timestamptz NOT NULL DEFAULT now(); when `kind = 'calcom'` the four Cal.com columns are all NOT NULL.
- `outbox_jobs` satisfies the house outbox schema: columns `event_id`, `event_type`, `payload`, `aggregate_type`, `aggregate_id`, `created_at`, `published_at` (plus `id` uuid PK, `status` default `pending` CHECK in `('pending','leased','sent','dead_letter')`, `attempts` integer NOT NULL DEFAULT 0 CHECK ≥ 0, `available_at` timestamptz NOT NULL DEFAULT now(), `leased_until`, `lease_owner`, `last_error`, `dead_letter_at`, `sent_at`); `event_type` CHECK lists exactly the 8 topics; `UNIQUE (event_id, event_type)`; foreign key `event_id → inbox_events(event_id)`; partial index on `available_at` WHERE `published_at IS NULL`; a cleanup query/routine deletes sent outbox rows whose `published_at` is older than 7 days.
- `booking_state`: `booking_uid` text PRIMARY KEY, `status` CHECK in `('scheduled','rescheduled','cancelled')`, `version` timestamptz NOT NULL, `latest_event_id` text NOT NULL, `start_time` timestamptz NOT NULL, `updated_at` timestamptz NOT NULL. `booking_transitions`: `id` uuid PK, `booking_uid` text NOT NULL, `event_id` text NOT NULL, `trigger_event` text NOT NULL, `start_time` timestamptz NOT NULL, `source_created_at` timestamptz NOT NULL, `resolution` CHECK in `('applied','ignored_stale','ignored_after_cancel','conflict')`, `recorded_at` timestamptz NOT NULL DEFAULT now().
- `processed_events`: `consumer` text NOT NULL, `idempotency_key` text NOT NULL, `processed_at` timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (`consumer`, `idempotency_key`).
- `OutboxTopic` is a TypeScript union with exactly the 8 topics and matches the DB CHECK. `DeliveryStore` exposes atomic `insertInboxWithJobs(event, jobs)`, `claimBatch`, `markSent`, `markFailed`, `markDeadLetter`, `getEventWithJobs`, `applyBookingEvent`, `releaseExpiredLeases` and `cleanupPublished`.
- The in-memory adapter implements the full interface deterministically with no network or credentials; `createDeliveryStoreFromEnv()` returns `null` when `DATABASE_URL` is unset or blank; the Postgres adapter uses parameterized queries and the Neon transaction API for atomic writes.

Scenarios: `20-acceptance/AC-034-01-delivery-schema.md`

## Task 2 — Canonical quiz event id and atomic ingestion

Scope: `api/_lib/delivery/ingestQuiz.ts` (pure event-id, job-plan builder and `ingestQuizSubmission`), plus the store transaction.

Acceptance criteria:

- `canonicalQuizEventId(brand, uuid)` returns `<brand>:quiz:<uuid>` and rejects any value that is not a UUID (same UUID pattern as `isUuid` in the admin store).
- `buildQuizJobs(lead, event_id)` returns: `email.visitor`, `email.operator`, `crm.contact`, `meta.complete` for every valid submission, plus `crm.opportunity` and `meta.lead` only when `lead.encaja === true`; no job is built for `noencaja` submissions in this module.
- Each job payload carries the normalized lead snapshot and its `event_id`; `aggregate_type = 'quiz_submission'` and `aggregate_id = event_id`.
- `ingestQuizSubmission` writes the inbox row (`kind = 'quiz'`, `brand = 'rexiai'`, payload = normalized lead) and all applicable jobs in one atomic transaction. A failure during job insertion rolls back the inbox row.
- Replaying the same `Idempotency-Key` returns the same `event_id` with `inserted: false`, creates no new inbox row and no new jobs; the stored fact is not overwritten.
- 100 concurrent calls with the same key converge to one inbox row and exactly one job per applicable topic; all callers receive the same `event_id`. No provider network call happens during ingestion.

Scenarios: `20-acceptance/AC-034-02-quiz-ingestion.md`

## Task 3 — `/api/quiz-submit` asynchronous contract

Scope: `api/quiz-submit.ts` rewritten to validate, ingest and answer `202`.

Acceptance criteria:

- A valid POST with a valid `Idempotency-Key` UUID returns `202` with body `{ event_id }` and performs zero Resend, Make, Airtable or Meta calls.
- A missing or malformed `Idempotency-Key` returns `400` with `{ error: { code: 'INVALID_IDEMPOTENCY_KEY', ... } }`; nothing is persisted and no provider is called.
- An invalid quiz payload returns `400 INVALID_PAYLOAD` using the existing parser rules; nothing is persisted and no provider is called.
- A retry with the same key and payload returns `202` with the same `event_id` and creates no duplicate inbox or outbox rows.
- A non-POST request returns `405 METHOD_NOT_ALLOWED`.
- When the delivery store is not configured (`DATABASE_URL` absent), the handler returns `503 DELIVERY_STORE_NOT_CONFIGURED` and persists nothing; a store failure returns `503` with a fixed error envelope and never leaks SQL, payload or PII.
- The handler has no import or call path to `sendResendEmail`, `sendQuizLeadToMake` or any Meta/Airtable client; the response has no `crmSent`/channel flags.

Scenarios: `20-acceptance/AC-034-03-quiz-submit-api.md`

## Task 4 — Frontend idempotency key for quiz and follow-up submissions

Scope: `src/domain/quizWebhook.ts` (`postWebhook`), a small `createIdempotencyKey()` helper, `src/pages/quizSubmission.ts`, `src/pages/useQuizFlow.ts`, `src/components/quiz/useNoEncajaFollowUp.ts`.

Acceptance criteria:

- `createIdempotencyKey()` returns a UUID v4 string using `crypto.randomUUID()` when available and a `crypto.getRandomValues` v4 fallback; the value never contains personal data.
- `postWebhook` accepts an optional `idempotencyKey` option and sends the `Idempotency-Key` header on the POST request when supplied; existing callers without the option keep working; a `202` response counts as success.
- `persistAndDispatchQuiz` generates one key per submission attempt (or uses a supplied `idempotencyKey`) and passes it to `postWebhook`.
- A failed submission retried by the user reuses the pending attempt's key; after a successful response or a new attempt, a new key is generated. The key is held in the hook/component state for the pending attempt.
- The `no-encaja` follow-up form sends an `Idempotency-Key` on its POST and reuses it across retries of the same pending attempt.

Scenarios: `20-acceptance/AC-034-04-frontend-idempotency.md`

## Task 5 — `/api/quiz-noencaja` through inbox + outbox

Scope: `api/quiz-noencaja.ts` and one no-encaja ingest helper.

Acceptance criteria:

- A valid POST with a valid `Idempotency-Key` UUID returns `202 { event_id }`, writes an inbox row with the same canonical `rexiai:quiz:<uuid>` id and `kind = 'noencaja'`, and enqueues exactly one `email.operator` job; no visitor email, CRM or Meta job is enqueued.
- A duplicate with the same key returns the same `event_id` and creates no additional row or job.
- Missing/malformed key returns `400 INVALID_IDEMPOTENCY_KEY`; invalid payload returns `400 INVALID_PAYLOAD`; non-POST returns `405`; none persist or call Resend.
- Store unconfigured returns `503 DELIVERY_STORE_NOT_CONFIGURED`; no inline `sendResendEmail` call remains in the handler.

Scenarios: `20-acceptance/AC-034-05-noencaja-outbox.md`

## Task 6 — Outbox worker: claim, lease, backoff, dead letter, alert

Scope: `api/_lib/delivery/outboxRelay.ts` (exports `OutboxRelay` / `publishPending`), store claim/mark methods, alert helper.

Acceptance criteria:

- Exported constants are `MAX_ATTEMPTS = 5`, `LEASE_SECONDS = 60`, `BACKOFF_BASE_SECONDS = 30`, `BACKOFF_FACTOR = 2`, `BACKOFF_CAP_SECONDS = 3600`, `BATCH_SIZE = 20`.
- The Postgres claim query uses `FOR UPDATE SKIP LOCKED` inside a transaction; it selects jobs where `published_at IS NULL`, `status = 'pending' AND available_at <= now` or `status = 'leased' AND leased_until < now`, sets `status = 'leased'`, `lease_owner`, `leased_until = now + LEASE_SECONDS`, and returns at most the batch limit. Two concurrent claims never return the same live lease.
- `runBatch({ store, consumers, now, random, workerId })` dispatches each claimed job to its topic consumer. Success sets `status = 'sent'`, `sent_at = now`, `published_at = now`.
- A transient failure increments `attempts`, sets `status = 'pending'`, `last_error` to a code, and `available_at = now + backoff(attempts, random)`; backoff is exponential from 30 s capped at 3600 s plus bounded jitter (with `random = () => 0`: 30 s, 60 s, 120 s, ...).
- A permanent failure moves the job to `dead_letter` immediately with `dead_letter_at`, `last_error` code and one alert; it is never claimed again.
- Reaching `MAX_ATTEMPTS` failures moves the job to `dead_letter` and calls `alertDeadLetter` exactly once. Alerting logs a structured line without payload/PII/secrets and optionally POSTs `{ event_id, event_type, attempts, last_error_code }` to `OUTBOX_ALERT_WEBHOOK_URL`; an alert delivery failure does not revert the dead-letter state.
- Lease expiry counts as a failed attempt when reclaimed: an expired leased job becomes claimable, increments `attempts`, and follows the same retry/dead-letter policy; a crashed worker does not block the job forever.
- One job failing never marks or retries sibling jobs of the same `event_id`; a retried email does not re-run CRM or Meta jobs.
- `cleanupPublished(now)` deletes only `sent` rows whose `published_at` is older than 7 days; pending, leased and dead-letter rows are untouched. The module exposes the relay/dedup tokens required by the house outbox gate.

Scenarios: `20-acceptance/AC-034-06-outbox-worker.md`

## Task 7 — Cron endpoint for the outbox worker

Scope: `api/cron/outbox.ts`, README scheduler runbook, local dev route if needed. Vercel Hobby forbids subdaily crons; scheduling is external in cron-job.org.

Acceptance criteria:

- `GET /api/cron/outbox` with `Authorization: Bearer <CRON_SECRET>` runs one `runBatch` and returns `200` with numeric counts `{ claimed, sent, retried, dead_lettered }` and no PII.
- `CRON_SECRET` unset or blank returns `503 CRON_NOT_CONFIGURED`; nothing is claimed or processed.
- Missing or wrong Authorization header returns `401 UNAUTHORIZED`; nothing is claimed or processed. Comparison is constant-time.
- Non-GET returns `405 METHOD_NOT_ALLOWED`.
- `vercel.json` declares no crons (deployable on Hobby); README documents the cron-job.org GET job for `/api/cron/outbox` every minute with `Authorization: Bearer <secret>` and the closed-store `503 DELIVERY_STORE_NOT_CONFIGURED` behavior.

Scenarios: `20-acceptance/AC-034-07-worker-cron.md`

## Task 8 — Resend consumers

Scope: `api/_lib/delivery/consumers/resend.ts` and the Resend client extension in `api/_lib/quiz/resendEmail.ts`.

Acceptance criteria:

- `email.visitor` sends the existing visitor diagnostic email to the lead's email with header `Idempotency-Key: <event_id>:visitor`; `email.operator` sends the existing operator notice with header `Idempotency-Key: <event_id>:operator`, choosing the quiz or no-encaja template from the job payload kind.
- The Resend request includes the exact `Idempotency-Key` header on every retry for the same job and event; the same key value is stable across worker restarts.
- Before calling Resend the consumer checks `dedupStore.alreadyProcessed(consumer, idempotencyKey)`; when already processed it returns success without any network call; on success it calls `dedupStore.markProcessed`.
- Error classification: 2xx success; 429, 5xx, network error and timeout transient; 400 and 422 permanent; 401, 403 and 404 transient; missing `RESEND_API_KEY` or recipient config transient with code `EMAIL_NOT_CONFIGURED`.
- Logs and `last_error` contain only a code/status, never the lead payload, email address, HTML body, API key or provider response body.

Scenarios: `20-acceptance/AC-034-08-resend-consumer.md`

## Task 9 — Airtable CRM consumers

Scope: `api/_lib/delivery/consumers/airtable.ts`.

Acceptance criteria:

- Config is read from `AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID`, `AIRTABLE_CONTACTS_TABLE` (default `Contacts`) and `AIRTABLE_OPPORTUNITIES_TABLE` (default `Opportunities`); missing config is a transient failure with code `CRM_NOT_CONFIGURED`.
- `crm.contact` searches the Contacts table with `filterByFormula={Quiz Event ID}='<event_id>'`; if a record exists it PATCHes that record, otherwise it POSTs a new record. It writes only real columns of the duplicated IAFA CRM template: `First Name` ← `nombre`, `Email` ← `email`, `Phone` ← `telefono`, `Estimated Value` ← `coste_oportunidad`, `Quiz Event ID` ← `<event_id>`; for non-qualified (`encaja: false`) it also writes `Title = 'no_califica'`, while for qualified does not overwrite Title. It never posts invented fields such as `nombre`, `score` or UTMs: the full normalized snapshot remains in the inbox jsonb for future projections.
  - `crm.opportunity` first resolves the linked contact by `{Quiz Event ID}='<event_id>'`; then searches Opportunities by `{Source Event ID}='<event_id>'` and POSTs when absent or PATCHes when present. Real columns: `Opportunity Name` ← `nombre`, `Stage = 'Evaluation'`, `Contacts = [contactRecordId]`, `Opportunity Value` ← `coste_oportunidad`, `Source Event ID` ← `<event_id>`. If the contact is not yet available, it fails transiently with `CRM_CONTACT_NOT_FOUND` so a later retry can link it; it never creates an orphan opportunity.
- Two executions for the same `event_id` produce exactly one create and at most one update; no second Contact is created.
- `crm.booking` finds the Contact by case-insensitive `Email` and updates real columns `Booking UID`, `Booking Status` (`cancelled` when the version is cancelled, otherwise `scheduled`; internal `rescheduled` projects to `scheduled` because that is the Airtable single-select choice), `Booking Start` (UTC ISO `start_time`) and `Booking Event Key` (`<triggerEvent>:<uid>:<startTime>` or the deterministic version identifier already recorded for that job). No matching Contact is a permanent failure `CRM_CONTACT_NOT_FOUND`; it never creates a Contact and never touches `Last Name`.
- Filter formulas URL-encode values and escape quotes; API errors map to 2xx success, 429/5xx/network/timeout transient, 400/422 permanent, 401/403/404 transient; logs and `last_error` never include tokens, PII or provider bodies.

Scenarios: `20-acceptance/AC-034-09-airtable-consumer.md`

## Task 10 — Meta CAPI consumers

Scope: `api/_lib/delivery/consumers/metaCapi.ts`.

Acceptance criteria:

- Config is read from `META_CAPI_TOKEN` and `META_PIXEL_ID`; missing config is a transient failure `META_NOT_CONFIGURED`.
- Topic mapping: `meta.complete` → event_name `CompleteRegistration`, `meta.lead` → `Lead`, `meta.schedule` → `Schedule`.
- CAPI `event_id` is deterministic: the quiz inbox `event_id` for `CompleteRegistration` and `Lead`; the applied booking version `event_id` for `Schedule`. Retries and re-deliveries reuse the same `event_name` + `event_id` pair.
- `user_data` sends SHA-256 hex of normalized email (trimmed lowercase) and phone (digits only, country prefix kept) when present, plus `fbp`, `fbc` and `event_source_url`; raw email/phone are never sent; `action_source` is `website`; `event_time` is the event's recorded timestamp in epoch seconds.
- Only the worker sends CAPI requests; ingestion and HTTP request handlers make none.
- Error classification: 2xx success; 429/5xx/network/timeout transient; 400/422 permanent; 401/403 transient; missing config transient `META_NOT_CONFIGURED`.
- The access token, raw PII and upstream error body never appear in logs, `last_error`, status responses or test output; `last_error` is a code/status only. The consumer uses the dedup store (`alreadyProcessed`/`markProcessed`) with key `meta:<event_name>:<event_id>`.

Scenarios: `20-acceptance/AC-034-10-meta-capi-consumer.md`

## Task 11 — Cal.com webhook receiver

Scope: `api/cal-webhook.ts`, payload normalization and stable event-id helper.

Acceptance criteria:

- Only POST is accepted; other methods return `405`.
- `CAL_WEBHOOK_SECRET` is required: unset/blank returns `503 CAL_WEBHOOK_NOT_CONFIGURED` and persists nothing. When set, the handler verifies `X-Cal-Signature-256` as hex HMAC-SHA256 of the raw request body using the secret in constant time; missing or invalid signature returns `401 INVALID_SIGNATURE` and persists nothing.
- Payload validation requires `triggerEvent` in `{BOOKING_CREATED, BOOKING_RESCHEDULED, BOOKING_CANCELLED}`, non-empty `payload.uid`, valid ISO `payload.startTime`, valid ISO `createdAt`; invalid JSON or fields return `400 INVALID_EVENT` and persist nothing.
- A valid signed event is persisted atomically as an inbox row (`kind = 'calcom'`, `brand = 'rexiai'`, `trigger_event`, `booking_uid`, `start_time`, `source_created_at`, raw payload) plus its state transition/jobs; the response is `200 { ok: true }` only after commit. A storage failure returns `503` with a fixed error envelope and no 2xx.
- Event id is `rexiai:calcom:<sha256-prefix-32>` over the canonical JSON array `[triggerEvent, uid, createdAt, startTime]`, so duplicate deliveries produce the same id; a duplicate returns `200` with the same body/`duplicate: true` and creates no new row or job. Secret, raw payload PII and signature are never logged.

Scenarios: `20-acceptance/AC-034-11-cal-webhook.md`

## Task 12 — Booking state machine and out-of-order convergence

Scope: `api/_lib/delivery/bookingState.ts` (pure resolver) and store application inside the Cal.com ingest transaction.

Acceptance criteria:

- States are `scheduled`, `rescheduled`, `cancelled`, keyed by `Booking UID`; the resolver compares the incoming `source_created_at` with the stored `version`.
- No existing state: `BOOKING_CREATED` → `scheduled`, `BOOKING_RESCHEDULED` → `rescheduled`, `BOOKING_CANCELLED` → `cancelled`. Scheduled/rescheduled enqueue `meta.schedule` (CAPI event_id = new version event_id) and `crm.booking`; cancelled enqueues `crm.booking` only and no `meta.schedule`.
- Incoming event older than stored version (`source_created_at < version`) is recorded with resolution `ignored_stale`; state and outbox are unchanged.
- A confirmed cancellation is terminal: any later or equal-version `BOOKING_CREATED` or `BOOKING_RESCHEDULED` is recorded as `ignored_after_cancel`; state remains `cancelled`, no `meta.schedule` is enqueued, and the old creation event cannot resurrect the booking.
- A newer `BOOKING_CANCELLED` from scheduled/rescheduled updates state to `cancelled`, records the transition, and enqueues `crm.booking` only (no negative Schedule).
- A newer `BOOKING_RESCHEDULED` updates `status = 'rescheduled'`, `version`, `start_time` and `latest_event_id`, preserves every earlier `start_time` in `booking_transitions`, and enqueues exactly one `meta.schedule` job with the new version event_id plus one `crm.booking` job.
- Equal-version cancellation wins and transitions a non-cancelled state to `cancelled`; any other equal-version conflicting trigger is recorded as `conflict` and changes nothing. A newer `BOOKING_CREATED` against an existing scheduled/rescheduled state is recorded as `conflict` and enqueues no job.
- A duplicate delivery of the same event id is deduplicated by the inbox unique key and creates no additional transition or job.

Scenarios: `20-acceptance/AC-034-12-booking-state-machine.md`

## Task 13 — Cal.com reconciliation sweep and stuck-outbox recovery

Scope: `api/_lib/delivery/calReconciliation.ts`, `api/cron/reconcile.ts`, README scheduler runbook. Scheduling is external in cron-job.org; no Vercel cron entry.

Acceptance criteria:

- `reconcileBookings({ store, config, fetchImpl, now })` reads recent Cal.com bookings through the existing Cal.com/cal.diy v2 client over the window `[now - 7 days, now + 30 days]`; missing `CALDIY_API_URL`/`CALDIY_API_KEY` returns a not-configured error; an upstream failure returns an upstream error and leaves local state and outbox unchanged.
- For each remote booking it compares `id` (Booking UID), `start` and `status` with local `booking_state`: a missing local booking is fed through the same state machine as a synthetic event (`BOOKING_CANCELLED` when remote status is cancelled, else `BOOKING_CREATED`) with a deterministic reconciliation event id and `source_created_at = now`; a status/start mismatch is fed as a synthetic `BOOKING_CANCELLED` or `BOOKING_RESCHEDULED`; a match produces no event, job or transition.
- Running the sweep twice with unchanged remote data performs no new event, transition or job on the second run.
- `releaseExpiredLeases(now)` / stuck-outbox recovery returns expired `leased` jobs to the claimable path under the same attempts/backoff/dead-letter policy and reports the released count.
- `GET /api/cron/reconcile` uses the same `CRON_SECRET` guard as `/api/cron/outbox` (`503 CRON_NOT_CONFIGURED`, `401 UNAUTHORIZED`, `405` on non-GET), returns `200 { reconciled, enqueued, released }` with no PII, returns `503 CALENDAR_NOT_CONFIGURED` when calendar config is absent and `502 CALENDAR_UPSTREAM_ERROR` on upstream failure, and `vercel.json` declares no crons; README documents the hourly cron-job.org GET job for `/api/cron/reconcile` with the same bearer secret.

Scenarios: `20-acceptance/AC-034-13-cal-reconciliation.md`

## Task 14 — Submission status API

Scope: `api/submissions.ts` plus `vercel.json` rewrite `/api/submissions/:id` → `/api/submissions?id=:id`.

Acceptance criteria:

- `GET /api/submissions/:id` returns `200` with:
  - `event_id`: the canonical id;
  - `milestones`: subset of `['accepted','email_delivered','crm_synced','meta_sent']` in that fixed order; `accepted` is always present; `email_delivered` when at least one email job exists and every existing email job is delivered; `crm_synced` when at least one CRM job (`crm.contact`, `crm.opportunity`, `crm.booking`) exists and every existing CRM job is delivered; `meta_sent` when at least one Meta job (`meta.complete`, `meta.lead`, `meta.schedule`) exists and every existing Meta job is delivered;
  - `channels`: object with keys `email_visitor`, `email_operator`, `crm_contact`, `crm_opportunity`, `meta_complete`, `meta_lead`, `meta_schedule`, `crm_booking`, each one of `accepted`, `delivered`, `dead_letter`, `not_applicable` (`accepted` covers pending/leased/retrying jobs, `delivered` covers sent, `not_applicable` when no job exists for that topic);
  - `jobs`: array of `{ topic, status, attempts, last_error_code }` using the same topic names and statuses `pending|leased|sent|dead_letter`.
- Channel states are independent: one channel may be `delivered` while another is `accepted` or `dead_letter`.
- Missing/blank id returns `400 INVALID_EVENT_ID`; unknown event returns `404 SUBMISSION_NOT_FOUND`; non-GET returns `405`; store unconfigured returns `503 DELIVERY_STORE_NOT_CONFIGURED`.
- The response has no payload, lead name/email/phone/message, tokens, webhook URLs or provider bodies; `last_error_code` is an allowlisted code (e.g. `HTTP_400`, `HTTP_500`, `NETWORK`, `NOT_CONFIGURED`, `INVALID_PAYLOAD`, `CRM_CONTACT_NOT_FOUND`); headers include `Cache-Control: no-store`.
- A dead-letter job is visible in `jobs` and in its channel state while already-delivered siblings stay `delivered`.

Scenarios: `20-acceptance/AC-034-14-submission-status-api.md`

## Task 15 — Environment, documentation and Make retirement

Scope: `.env.example`, `README.md`, dependency/config docs, removal of dead synchronous orchestration tests/paths.

Acceptance criteria:

- `.env.example` lists empty/safe placeholders with server-only comments (no `VITE_` prefix except existing public vars): `CRON_SECRET`, `CAL_WEBHOOK_SECRET`, `AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID`, `AIRTABLE_CONTACTS_TABLE=Contacts`, `AIRTABLE_OPPORTUNITIES_TABLE=Opportunities`, restored `META_CAPI_TOKEN`, optional `OUTBOX_ALERT_WEBHOOK_URL`, and updated `DATABASE_URL` comment for the delivery ledger; `MAKE_QUIZ_WEBHOOK_URL` is marked deprecated for the quiz path.
- `README.md` documents the async flow (`202 { event_id }`), `/api/submissions/:id`, Cal.com webhook, the two cron endpoints, the new environment variables, and states that Make is no longer orchestrated by the quiz endpoints.
- `api/quiz-submit.ts` and `api/quiz-noencaja.ts` contain no import or call to `sendQuizLeadToMake`, `sendResendEmail` or any provider client; old tests asserting synchronous 200 flags or a Make call are updated to the new contract.
- Missing external credentials fail explicitly with documented codes (`DELIVERY_STORE_NOT_CONFIGURED`, `CRON_NOT_CONFIGURED`, `CAL_WEBHOOK_NOT_CONFIGURED`, `EMAIL_NOT_CONFIGURED`, `CRM_NOT_CONFIGURED`, `META_NOT_CONFIGURED`) and never fake a successful delivery; tests use doubles and require no live credentials.
- `lint-outbox-schema.sh` and `check-outbox-relay.sh` exit 0 against the repository; no hardcoded secret, token, webhook URL or PII appears in source, docs, logs or test output.

Scenarios: `20-acceptance/AC-034-15-env-docs.md`

## Decisiones del gate humano (resueltas 28/12/2026)

El usuario aprobó implementar el plan completo y estas resoluciones técnicas:

1. **Sin modo sombra:** el worker es el único orquestador; no se llama a Make desde las APIs ni se crea un comparador en sombra.
2. **Meta:** se conserva la semántica de negocio existente. `CompleteRegistration` en todo quiz válido; `Lead` solo si `encaja: true` (equivale al umbral actual de score ≥ 40 sin descalificador); `Schedule` solo en `scheduled`/`rescheduled`, con una clave nueva por versión. Nunca en cancelación.
3. **Paridad:** este repo implementa solo rexiAI; cuadra-web tiene su propia spec y rama.
4. **Airtable:** los campos reales existentes son la única fuente de verdad; no se inventan columnas. El detalle de mapeo está en Task 9. La unicidad lógica se garantiza con la PK del inbox y un único job por topic; el upsert busca por `Quiz Event ID` / `Source Event ID` antes de crear.
5. **Sin audiencia de exclusión:** no se implementa ahora; una cancelación solo actualiza CRM y nunca emite Schedule negativo.
6. **Defaults operativos aprobados:** 5 intentos, lease 60 s, backoff 30 s × 2 con cap 3600 s, batch 20, cron outbox cada minuto y reconciliación cada hora. Son constantes exportadas e inyectables para tests.
7. **Cal.com:** `CAL_WEBHOOK_SECRET` para HMAC (fail closed si falta); la conciliación reutiliza `CALDIY_API_URL`/`CALDIY_API_KEY` del cliente admin existente. Son variables de entorno server-only documentadas; no se inventan credenciales ni se verifican servicios en vivo en tests.
8. **`/api/quiz-noencaja` incluido:** mismo inbox/outbox y solo `email.operator`.
