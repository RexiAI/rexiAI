# AC-034: `/api/quiz-submit` asynchronous contract

## AC-034-13 — Valid submission returns 202 with event_id and touches no provider
Given a POST to `/api/quiz-submit` with a valid quiz payload and a valid UUID `Idempotency-Key`
When `handleQuizSubmit` runs with a fetch double that records any call
Then the response status is `202` and the body is `{ event_id: 'rexiai:quiz:<uuid>' }`
And the inbox row and applicable outbox jobs exist
And zero calls are made to Resend, Make, Airtable or Meta

## AC-034-14 — Missing or malformed Idempotency-Key is rejected before ingestion
Given a POST with a valid quiz payload and no `Idempotency-Key` header or a non-UUID value
When `handleQuizSubmit` runs
Then the response status is `400` with `error.code = 'INVALID_IDEMPOTENCY_KEY'`
And no inbox row or outbox job is written and no provider is called

## AC-034-15 — Invalid quiz payload is rejected before ingestion
Given a POST with a valid `Idempotency-Key` and a payload rejected by the existing quiz parser (missing name, bad email or score outside 0..100)
When `handleQuizSubmit` runs
Then the response status is `400` with `error.code = 'INVALID_PAYLOAD'`
And no inbox row or outbox job is written and no provider is called

## AC-034-16 — Duplicate retry returns the same 202 event id without duplicating work
Given a first valid POST returned `202` with an `event_id`
When the same POST with the same `Idempotency-Key` runs again
Then the response is `202` with the same `event_id`
And the inbox row count and per-topic job counts are unchanged

## AC-034-17 — Non-POST requests return 405
Given a GET request to `/api/quiz-submit`
When the handler runs
Then the response status is `405` with `error.code = 'METHOD_NOT_ALLOWED'`
And nothing is persisted

## AC-034-18 — Unconfigured delivery store returns 503 and persists nothing
Given `DATABASE_URL` is unset so the delivery store factory returns `null`
When a valid POST with a valid `Idempotency-Key` runs
Then the response status is `503` with `error.code = 'DELIVERY_STORE_NOT_CONFIGURED'`
And no provider is called and no SQL or payload leaks in the body
