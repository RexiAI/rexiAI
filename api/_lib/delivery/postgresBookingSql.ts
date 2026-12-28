export const GET_BOOKING_STATE_SQL: string = 'SELECT * FROM booking_state WHERE booking_uid = $1'
export const GET_TRANSITIONS_SQL: string =
  'SELECT * FROM booking_transitions WHERE booking_uid = $1 ORDER BY recorded_at, id'
export const UPSERT_BOOKING_STATE_SQL: string = `
INSERT INTO booking_state
  (
    booking_uid, status, version, latest_event_id, start_time, updated_at
  )
VALUES (
  $1, $2, $3::timestamptz, $4, $5::timestamptz, $6::timestamptz
)
ON CONFLICT (booking_uid) DO UPDATE SET
  status = EXCLUDED.status, version = EXCLUDED.version,
  latest_event_id = EXCLUDED.latest_event_id, start_time = EXCLUDED.start_time,
  updated_at = EXCLUDED.updated_at`
export const INSERT_TRANSITION_SQL: string = `
INSERT INTO booking_transitions
  (
    booking_uid, event_id, trigger_event,
    start_time, source_created_at, resolution
  )
VALUES (
  $1, $2, $3, $4::timestamptz, $5::timestamptz, $6
)`
export const INSERT_BOOKING_JOBS_SQL: string = `
INSERT INTO outbox_jobs
  (
    event_id, event_type, payload, aggregate_type, aggregate_id
  )
SELECT
  $1, j.event_type, j.payload, j.aggregate_type, j.aggregate_id
FROM jsonb_to_recordset($2::jsonb) AS j(
  event_type text, payload jsonb, aggregate_type text, aggregate_id text
)
ON CONFLICT (event_id, event_type) DO NOTHING`
