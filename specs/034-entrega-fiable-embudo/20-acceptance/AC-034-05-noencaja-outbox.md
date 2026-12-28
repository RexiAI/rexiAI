# AC-034: `/api/quiz-noencaja` through inbox and outbox

## AC-034-24 — Valid no-encaja submission returns 202 and enqueues only operator email
Given a valid POST to `/api/quiz-noencaja` with a valid UUID `Idempotency-Key`
When `handleQuizNoEncaja` runs
Then the response status is `202` and the body is `{ event_id: 'rexiai:quiz:<uuid>' }`
And the inbox row has `kind = 'noencaja'`
And exactly one `email.operator` job is enqueued
And no `email.visitor`, CRM or Meta job is enqueued

## AC-034-25 — Duplicate no-encaja retry creates nothing new
Given a no-encaja submission was accepted with key `K`
When the same POST with key `K` runs again
Then the response is `202` with the same `event_id`
And there is still one inbox row and one `email.operator` job

## AC-034-26 — Invalid no-encaja requests persist nothing
Given a POST to `/api/quiz-noencaja` with a missing or malformed `Idempotency-Key` and a valid payload
When the handler runs
Then it returns `400 INVALID_IDEMPOTENCY_KEY`
And given a valid key with an invalid payload it returns `400 INVALID_PAYLOAD`
And no row or job is written and no provider is called

## AC-034-27 — Unconfigured store returns 503 and no inline Resend call remains
Given `DATABASE_URL` is unset
When a valid no-encaja POST runs
Then it returns `503 DELIVERY_STORE_NOT_CONFIGURED`
And the handler has no import or call path to `sendResendEmail`
And no email network request is attempted
