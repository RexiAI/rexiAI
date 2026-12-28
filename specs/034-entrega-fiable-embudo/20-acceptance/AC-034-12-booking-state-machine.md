# AC-034: Booking state machine and out-of-order convergence

## AC-034-64 — A new BOOKING_CREATED creates a scheduled booking
Given no local `booking_state` exists for Booking UID `B`
When a `BOOKING_CREATED` event for `B` is applied
Then `booking_state` has `status = 'scheduled'`, `version = createdAt` and `start_time = payload.startTime`
And one `applied` transition row is recorded in `booking_transitions`
And exactly one `meta.schedule` job (with the version event id) and one `crm.booking` job are enqueued

## AC-034-65 — A first BOOKING_RESCHEDULED still converges to rescheduled
Given no local `booking_state` exists for Booking UID `B`
When a `BOOKING_RESCHEDULED` event for `B` is applied
Then `booking_state` has `status = 'rescheduled'` and the new `start_time`
And an `applied` transition is recorded and exactly one `meta.schedule` plus one `crm.booking` job are enqueued

## AC-034-66 — A cancellation emits CRM work and no negative Schedule
Given no local `booking_state` exists for Booking UID `B`
When a `BOOKING_CANCELLED` event is applied
Then `booking_state` has `status = 'cancelled'`
And an `applied` transition is recorded
And exactly one `crm.booking` job with cancelled status is enqueued
And no `meta.schedule` job is enqueued

## AC-034-67 — An old BOOKING_CREATED cannot resurrect a cancelled booking
Given Booking UID `B` is `cancelled` at version `T2`
When a `BOOKING_CREATED` event with `createdAt` `T1` older than `T2` is applied
Then `booking_state` remains `cancelled` with `latest_event_id` unchanged
And the transition is recorded with resolution `ignored_after_cancel`
And no `meta.schedule` or `crm.booking` job is enqueued

## AC-034-68 — Older events are recorded as stale and ignored
Given Booking UID `B` has state at version `T2`
When an event with `createdAt` older than `T2` arrives
Then the state, version, start time and outbox are unchanged
And the event is recorded in `booking_transitions` with resolution `ignored_stale`

## AC-034-69 — Reschedule updates state, preserves history and emits exactly one new Schedule
Given Booking UID `B` is `scheduled` at version `T1` with start time `S1`
When a `BOOKING_RESCHEDULED` event arrives with `createdAt` `T2 > T1` and start time `S2`
Then `booking_state` has `status = 'rescheduled'`, `version = T2`, `start_time = S2` and the new `latest_event_id`
And `booking_transitions` keeps the earlier `S1` row and adds an `applied` row with `S2`
And exactly one `meta.schedule` job with the new version event id and one `crm.booking` job (status `rescheduled`, start `S2`) are enqueued

## AC-034-70 — Duplicate reschedules and invalid transitions do not add Schedule jobs
Given Booking UID `B` has a reschedule event already applied
When the same event is delivered again
Then no new transition or `meta.schedule` job is created
And given `B` is `scheduled` and a newer `BOOKING_CREATED` arrives, it is recorded as `conflict` and enqueues no job
And a second distinct reschedule with a newer `createdAt` emits one new `meta.schedule` job with its own new version event id

## AC-034-71 — Equal-version conflicts resolve cancellation first
Given Booking UID `B` is `scheduled` at version `T`
When a `BOOKING_CANCELLED` with the same `createdAt` `T` is applied
Then the state becomes `cancelled` and a `crm.booking` job is enqueued
And when a different non-cancellation trigger with the same version `T` arrives against a non-cancelled state, it is recorded as `conflict` and changes nothing
