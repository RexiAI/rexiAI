export const INBOX_WITH_JOBS_SQL: string = `
WITH new_inbox AS (
  INSERT INTO inbox_events
    (
      event_id, kind, brand, payload, trigger_event,
      booking_uid, start_time, source_created_at
    )
  VALUES (
    $1, $2, $3, $4::jsonb, $5, $6, $7::timestamptz, $8::timestamptz
  )
  ON CONFLICT (event_id) DO NOTHING
  RETURNING event_id
), inserted_jobs AS (
  INSERT INTO outbox_jobs
    (
      event_id, event_type, payload, aggregate_type, aggregate_id
    )
  SELECT
    n.event_id, j.event_type, j.payload, j.aggregate_type, j.aggregate_id
  FROM new_inbox n
  CROSS JOIN jsonb_to_recordset($9::jsonb) AS j(
    event_type text, payload jsonb, aggregate_type text, aggregate_id text
  )
  ON CONFLICT (event_id, event_type) DO NOTHING
)
SELECT event_id FROM new_inbox`

export const CLAIM_BATCH_SQL: string = `
WITH due AS (
  SELECT id FROM outbox_jobs
  WHERE published_at IS NULL
    AND ((status = 'pending' AND available_at <= $1::timestamptz)
      OR (status = 'leased' AND leased_until < $1::timestamptz))
  ORDER BY available_at
  LIMIT $2
  FOR UPDATE SKIP LOCKED
)
UPDATE outbox_jobs o
SET status = CASE
      WHEN o.status = 'leased' AND o.attempts + 1 >= $5 THEN 'dead_letter'
      ELSE 'leased'
    END,
    attempts = CASE WHEN o.status = 'leased' THEN o.attempts + 1 ELSE o.attempts END,
    dead_letter_at = CASE
      WHEN o.status = 'leased' AND o.attempts + 1 >= $5 THEN $1::timestamptz
      ELSE o.dead_letter_at
    END,
    last_error = CASE
      WHEN o.status = 'leased' AND o.attempts + 1 >= $5 THEN 'LEASE_EXPIRED'
      ELSE o.last_error
    END,
    lease_owner = CASE
      WHEN o.status = 'leased' AND o.attempts + 1 >= $5 THEN NULL
      ELSE $3
    END,
    leased_until = CASE
      WHEN o.status = 'leased' AND o.attempts + 1 >= $5 THEN NULL
      ELSE $4::timestamptz
    END
FROM due
WHERE o.id = due.id
RETURNING o.*`

export const MARK_SENT_SQL: string = `
UPDATE outbox_jobs
SET status = 'sent', sent_at = $2::timestamptz, published_at = $2::timestamptz,
    lease_owner = NULL, leased_until = NULL
WHERE id = $1`

export const MARK_FAILED_SQL: string = `
UPDATE outbox_jobs
SET attempts = attempts + 1, status = 'pending', last_error = $2,
    available_at = $3::timestamptz, lease_owner = NULL, leased_until = NULL
WHERE id = $1
RETURNING *`

export const MARK_DEAD_LETTER_SQL: string = `
UPDATE outbox_jobs
SET status = 'dead_letter', dead_letter_at = $2::timestamptz, last_error = $3,
    lease_owner = NULL, leased_until = NULL
WHERE id = $1 AND status <> 'dead_letter'
RETURNING id`

export const INSERT_INBOX_SQL: string = `
INSERT INTO inbox_events
  (
    event_id, kind, brand, payload, trigger_event,
    booking_uid, start_time, source_created_at
  )
VALUES (
  $1, $2, $3, $4::jsonb, $5, $6, $7::timestamptz, $8::timestamptz
)
ON CONFLICT (event_id) DO NOTHING
RETURNING event_id`

export const INBOX_EXISTS_SQL: string = 'SELECT event_id FROM inbox_events WHERE event_id = $1'

export const GET_EVENT_SQL: string = 'SELECT * FROM inbox_events WHERE event_id = $1'
export const GET_EVENT_JOBS_SQL: string =
  'SELECT * FROM outbox_jobs WHERE event_id = $1 ORDER BY created_at, event_type'

export const SELECT_EXPIRED_LEASES_SQL: string = `
SELECT * FROM outbox_jobs
WHERE status = 'leased' AND leased_until < $1::timestamptz
FOR UPDATE SKIP LOCKED`
export const RELEASE_ONE_SQL: string = `
UPDATE outbox_jobs
SET attempts = attempts + 1, status = $2, last_error = 'LEASE_EXPIRED',
    available_at = $3::timestamptz, dead_letter_at = $4::timestamptz,
    lease_owner = NULL, leased_until = NULL
WHERE id = $1
RETURNING *`

export const CLEANUP_PUBLISHED_SQL: string = `
DELETE FROM outbox_jobs
WHERE status = 'sent' AND published_at < $1::timestamptz
RETURNING id`

export const DEDUP_CHECK_SQL: string =
  'SELECT 1 AS found FROM processed_events WHERE consumer = $1 AND idempotency_key = $2'
export const DEDUP_MARK_SQL: string = `
INSERT INTO processed_events
  (consumer, idempotency_key)
VALUES ($1, $2)
ON CONFLICT (consumer, idempotency_key) DO NOTHING`
