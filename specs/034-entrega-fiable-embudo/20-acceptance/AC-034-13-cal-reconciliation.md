# AC-034: Cal.com reconciliation sweep and stuck-outbox recovery

## AC-034-72 — Reconciliation enqueues a missing remote booking once
Given Cal.com returns a recent booking for UID `B` and no local `booking_state` exists for `B`
When `reconcileBookings` runs at `now`
Then a synthetic event is ingested with a deterministic reconciliation event id and `source_created_at = now`
And it is applied through the booking state machine and enqueues the applicable outbox jobs
And repeating the sweep with unchanged remote data creates no second event, transition or job

## AC-034-73 — Reconciliation corrects a status or start-time mismatch
Given local `booking_state` for UID `B` is `scheduled` at `S1` and Cal.com reports the booking cancelled or moved to `S2`
When `reconcileBookings` runs
Then a synthetic `BOOKING_CANCELLED` or `BOOKING_RESCHEDULED` event is applied
And the local state converges to the remote status/start
And a booking whose local state already matches produces zero events, transitions and jobs

## AC-034-74 — Reconciliation upstream and configuration failures change nothing
Given `CALDIY_API_URL` or `CALDIY_API_KEY` is missing
When `GET /api/cron/reconcile` runs with a valid cron credential
Then the response status is `503` with `error.code = 'CALENDAR_NOT_CONFIGURED'` and local state is unchanged
And given the calendar API fails or returns malformed data, the response is `502 CALENDAR_UPSTREAM_ERROR` and local state and outbox are unchanged

## AC-034-75 — Stuck-outbox recovery returns expired leases to the claimable path
Given an outbox job is `leased` with `leased_until < now`
When `releaseExpiredLeases(now)` or the reconciliation stuck-outbox step runs
Then the expired job is returned to the claimable path with the failure attempt counted under the same backoff/dead-letter policy
And the summary reports the released count
And a job at `MAX_ATTEMPTS` becomes `dead_letter` with one alert rather than looping

## AC-034-76 — Reconcile endpoint is guarded and declared as a cron
Given `CRON_SECRET` is unset, then `GET /api/cron/reconcile` returns `503 CRON_NOT_CONFIGURED` and processes nothing
And given a wrong or missing Authorization header it returns `401 UNAUTHORIZED`
And a non-GET request returns `405`
And with a valid credential it returns `200 { reconciled, enqueued, released }` with no payload or personal data
And `vercel.json` declares no crons and README documents the hourly cron-job.org GET job for `/api/cron/reconcile` with the bearer secret
