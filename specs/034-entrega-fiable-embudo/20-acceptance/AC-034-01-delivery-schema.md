# AC-034: Delivery ledger schema and persistence abstraction

## AC-034-01 — Inbox table records facts with unique event ids
Given the migration `db/migrations/002-delivery-ledger.sql` has been applied
When the `inbox_events` table definition is inspected
Then `event_id` is the primary key and `payload` is `jsonb NOT NULL`
And `kind` accepts only `quiz`, `noencaja`, `calcom` and `reconciliation`
And a row with `kind = 'calcom'` requires non-null `trigger_event`, `booking_uid`, `start_time` and `source_created_at`
And `received_at` is NOT NULL with default `now()`

## AC-034-02 — Outbox table matches the house schema and dedupe constraint
Given the migration has been applied
When the `outbox_jobs` table definition is inspected
Then the columns `event_id`, `event_type`, `payload`, `aggregate_type`, `aggregate_id`, `created_at` and `published_at` exist
And `event_type` accepts only the eight topics `email.visitor`, `email.operator`, `crm.contact`, `crm.opportunity`, `meta.complete`, `meta.lead`, `meta.schedule` and `crm.booking`
And `status` accepts only `pending`, `leased`, `sent` and `dead_letter`, with `attempts` defaulting to `0`
And `UNIQUE (event_id, event_type)` is enforced and `event_id` references `inbox_events(event_id)`
And a partial index covers `(available_at) WHERE published_at IS NULL`
And a cleanup query deletes sent outbox rows whose `published_at` is older than 7 days

## AC-034-03 — Booking state and transition history tables exist
Given the migration has been applied
When `booking_state` and `booking_transitions` are inspected
Then `booking_state` has `booking_uid` as primary key, `status` limited to `scheduled`, `rescheduled` and `cancelled`, and NOT NULL `version`, `latest_event_id`, `start_time` and `updated_at`
And `booking_transitions` has `id`, `booking_uid`, `event_id`, `trigger_event`, `start_time`, `source_created_at`, `resolution` limited to `applied`, `ignored_stale`, `ignored_after_cancel` and `conflict`, and `recorded_at` defaulting to `now()`

## AC-034-04 — Processed events dedup table exists
Given the migration has been applied
When `processed_events` is inspected
Then its primary key is the composite `(consumer, idempotency_key)`
And `processed_at` is NOT NULL with default `now()`

## AC-034-05 — In-memory store implements the full delivery contract without credentials
Given no `DATABASE_URL` is configured and no network is available
When the in-memory delivery store is exercised through `insertInboxWithJobs`, `claimBatch`, `markSent`, `markFailed`, `markDeadLetter`, `getEventWithJobs`, `applyBookingEvent`, `releaseExpiredLeases` and `cleanupPublished`
Then every method returns the shapes declared by `DeliveryStore`
And no environment credential or network client is read

## AC-034-06 — Store factory fails explicitly when DATABASE_URL is absent
Given `DATABASE_URL` is unset or blank
When `createDeliveryStoreFromEnv` is called
Then it returns `null`
And when `DATABASE_URL` is a non-empty string the Neon adapter is constructed and every query is parameterized
