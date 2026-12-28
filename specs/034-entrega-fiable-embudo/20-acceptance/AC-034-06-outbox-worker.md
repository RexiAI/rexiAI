# AC-034: Outbox worker — claim, lease, backoff, dead letter, alert

## AC-034-28 — Claim takes due pending jobs and marks them leased
Given a store with one pending outbox job whose `available_at` is at or before `now`
When `claimBatch` runs at `now` with `workerId = 'w1'` and `LEASE_SECONDS = 60`
Then the job is returned with `status = 'leased'`, `lease_owner = 'w1'` and `leased_until = now + 60s`
And its `attempts` value is unchanged

## AC-034-29 — Claim skips live leases and uses SKIP LOCKED
Given one job leased until `now + 60s` and one job whose lease expired at `now - 1s`
When a second worker claims a batch at `now`
Then only the expired-lease job is returned
And a job with a live lease is never returned to two workers at once
And the Postgres claim SQL contains `FOR UPDATE SKIP LOCKED` inside a transaction

## AC-034-30 — Successful delivery marks the job sent
Given a leased job for topic `email.visitor`
When its consumer returns success at `now`
Then the job has `status = 'sent'`, `sent_at = now` and `published_at = now`
And it is no longer returned by a later claim

## AC-034-31 — Transient failure retries with exponential backoff and jitter
Given a claimed job fails transiently with code `HTTP_500` at `now` and injected `random = () => 0`
When the failure is recorded the first time
Then `attempts = 1`, `status = 'pending'`, `last_error = 'HTTP_500'` and `available_at = now + 30s`
When a second transient failure is recorded
Then `attempts = 2` and `available_at = now + 60s`
And with a non-zero injected random the jitter is bounded to `[0, min(delay, 300)]` seconds

## AC-034-32 — Permanent failure moves the job to dead letter immediately
Given a claimed job fails with a permanent error such as `HTTP_400` or `INVALID_PAYLOAD`
When the failure is recorded
Then `status = 'dead_letter'`, `dead_letter_at = now` and `last_error` is the error code
And `alertDeadLetter` is called exactly once
And the job is never returned by a later claim

## AC-034-33 — Reaching the attempt limit dead-letters the job with one alert
Given a claimed job already has `attempts = 4` (`MAX_ATTEMPTS = 5`) and fails transiently once more
When the failure is recorded
Then the job becomes `dead_letter` with `dead_letter_at = now`
And `alertDeadLetter` is called exactly once and no sixth attempt is scheduled

## AC-034-34 — Expired lease recovery counts as a failed attempt
Given a job is `leased` with `leased_until < now` and `attempts = 0`
When another worker claims at `now`
Then the job is returned to the worker with `attempts = 1`
And when expired-lease recovery reaches `MAX_ATTEMPTS` the job becomes `dead_letter` and alerts once

## AC-034-35 — Channel jobs are independent under failure and retry
Given one event has an `email.visitor` job and a `crm.contact` job
When the email job fails transiently and the CRM job succeeds in the same batch
Then the CRM job is `sent` and the email job is `pending` for retry
And when the email job is later retried, only the email consumer is invoked and the CRM job is not re-executed

## AC-034-36 — Cleanup removes only sent rows older than seven days
Given sent jobs with `published_at` 8 days and 6 days before `now`, a pending job older than 8 days and a dead-letter job older than 8 days
When `cleanupPublished(now)` runs
Then only the sent job with `published_at` older than 7 days is deleted
And the recent sent job, the pending job and the dead-letter job remain
