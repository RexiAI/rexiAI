# AC-034: Canonical quiz event id and atomic ingestion

## AC-034-07 — Canonical event id format and UUID validation
Given brand `rexiai` and the UUID `123e4567-e89b-42d3-a456-426614174000`
When `canonicalQuizEventId` is called
Then it returns `rexiai:quiz:123e4567-e89b-42d3-a456-426614174000`
And a non-UUID value such as `abc`, an empty string or a UUID with surrounding spaces is rejected

## AC-034-08 — Qualified submission enqueues all applicable jobs
Given a valid quiz payload with `encaja: true`
When `buildQuizJobs` builds the plan for `rexiai:quiz:123e4567-e89b-42d3-a456-426614174000`
Then the topics are exactly `email.visitor`, `email.operator`, `crm.contact`, `crm.opportunity`, `meta.complete` and `meta.lead`
And every job payload carries the event id and the normalized lead snapshot
And `aggregate_type` is `quiz_submission` and `aggregate_id` is the event id
And no provider network function is invoked

## AC-034-09 — Non-qualified submission skips opportunity and lead jobs
Given a valid quiz payload with `encaja: false`
When `buildQuizJobs` builds the plan
Then the topics are exactly `email.visitor`, `email.operator`, `crm.contact` and `meta.complete`
And no `crm.opportunity` or `meta.lead` job is created

## AC-034-10 — Ingest commits inbox and all jobs atomically
Given an in-memory store whose transaction throws after the inbox row is inserted
When `ingestQuizSubmission` runs
Then the call fails and `getEventWithJobs` finds no inbox row and zero outbox jobs for that event id

## AC-034-11 — Replay with the same Idempotency-Key creates nothing new
Given a submission was ingested with `Idempotency-Key` UUID `123e4567-e89b-42d3-a456-426614174000`
When `ingestQuizSubmission` is called again with the same key and a different payload
Then it returns the same `event_id` with `inserted: false`
And there is exactly one inbox row and one job per applicable topic
And the originally stored payload is unchanged

## AC-034-12 — 100 concurrent retries converge to one fact set
Given 100 concurrent calls to `ingestQuizSubmission` all use the same valid Idempotency-Key
When all calls settle
Then every call returns the same `event_id`
And the store contains exactly one inbox row and exactly one job per applicable topic
