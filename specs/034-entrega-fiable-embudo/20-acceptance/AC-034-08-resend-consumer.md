# AC-034: Resend consumers

## AC-034-42 — Visitor email job uses the stable visitor idempotency key
Given an `email.visitor` job for event `E`
When the Resend consumer sends the visitor diagnostic email
Then the request goes to the visitor's email with the existing visitor diagnostic subject/content
And the Resend request carries the header `Idempotency-Key: E:visitor`

## AC-034-43 — Operator email job uses the stable operator key and correct template
Given an `email.operator` job for event `E`
When the job payload kind is `quiz`
Then the request sends the existing quiz operator notice with `Idempotency-Key: E:operator`
And when the job payload kind is `noencaja`, it sends the existing no-encaja operator notice with the same `Idempotency-Key: E:operator`

## AC-034-44 — Dedup store short-circuits already processed messages
Given the dedup store reports `alreadyProcessed(consumer, idempotencyKey) === true`
When the Resend consumer handles the job
Then it returns success without making a Resend network call
And after a real successful send it calls `markProcessed(consumer, idempotencyKey)`

## AC-034-45 — Resend errors are classified as transient or permanent
Given the Resend API returns HTTP 429 or 500, or the request times out/throws
When the consumer handles the response
Then it returns a transient failure with a code such as `HTTP_429`, `HTTP_500` or `NETWORK`
And given HTTP 400 or 422 it returns a permanent failure
And given missing `RESEND_API_KEY` or recipient config it returns a transient failure `EMAIL_NOT_CONFIGURED`
And 401, 403 and 404 are transient

## AC-034-46 — Resend logs and last_error never expose PII or secrets
Given a Resend failure with a response body containing email data or key fragments
When the consumer records the failure
Then `last_error` contains only a code/status value
And logs contain no email address, lead payload, HTML body, API key or provider response body
