-- Spec 034 — delivery ledger and durable outbox (Neon/Postgres).

CREATE TABLE IF NOT EXISTS inbox_events (
  event_id text PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('quiz', 'noencaja', 'calcom', 'reconciliation')),
  brand text NOT NULL,
  payload jsonb NOT NULL,
  trigger_event text,
  booking_uid text,
  start_time timestamptz,
  source_created_at timestamptz,
  received_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT inbox_calcom_fields CHECK (
    kind <> 'calcom'
    OR (trigger_event IS NOT NULL AND booking_uid IS NOT NULL
      AND start_time IS NOT NULL AND source_created_at IS NOT NULL)
  )
);

CREATE TABLE IF NOT EXISTS outbox_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id text NOT NULL REFERENCES inbox_events (event_id),
  event_type text NOT NULL CHECK (event_type IN (
    'email.visitor', 'email.operator', 'crm.contact', 'crm.opportunity',
    'meta.complete', 'meta.lead', 'meta.schedule', 'crm.booking'
  )),
  payload jsonb NOT NULL,
  aggregate_type text NOT NULL,
  aggregate_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  published_at timestamptz,
  status text NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'leased', 'sent', 'dead_letter')),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  available_at timestamptz NOT NULL DEFAULT now(),
  leased_until timestamptz,
  lease_owner text,
  last_error text,
  dead_letter_at timestamptz,
  sent_at timestamptz,
  CONSTRAINT outbox_jobs_event_topic_unique UNIQUE (event_id, event_type)
);

CREATE INDEX IF NOT EXISTS outbox_jobs_available_idx
  ON outbox_jobs (available_at)
  WHERE published_at IS NULL;

CREATE TABLE IF NOT EXISTS processed_events (
  consumer text NOT NULL,
  idempotency_key text NOT NULL,
  processed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (consumer, idempotency_key)
);

CREATE TABLE IF NOT EXISTS booking_state (
  booking_uid text PRIMARY KEY,
  status text NOT NULL CHECK (status IN ('scheduled', 'rescheduled', 'cancelled')),
  version timestamptz NOT NULL,
  latest_event_id text NOT NULL,
  start_time timestamptz NOT NULL,
  updated_at timestamptz NOT NULL
);

CREATE TABLE IF NOT EXISTS booking_transitions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_uid text NOT NULL,
  event_id text NOT NULL,
  trigger_event text NOT NULL,
  start_time timestamptz NOT NULL,
  source_created_at timestamptz NOT NULL,
  resolution text NOT NULL CHECK (resolution IN (
    'applied', 'ignored_stale', 'ignored_after_cancel', 'conflict'
  )),
  recorded_at timestamptz NOT NULL DEFAULT now()
);

-- TTL cleanup: sent rows older than seven days are removed by the relay too
-- (cleanupPublished), and this statement documents the retention policy.
DELETE FROM outbox_jobs WHERE published_at < NOW() - INTERVAL '7 days';
