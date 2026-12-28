# AC-034: Frontend idempotency key for quiz and follow-up submissions

## AC-034-19 — Idempotency key helper produces a UUID v4
Given the browser crypto API exposes `randomUUID`
When `createIdempotencyKey()` is called
Then it returns a string matching the UUID v4 pattern
And when `randomUUID` is unavailable the `getRandomValues` fallback still returns a UUID v4 string
And the value contains no personal data

## AC-034-20 — postWebhook sends the Idempotency-Key header
Given `postWebhook(url, payload, { idempotencyKey, fetchImpl })` is called with key `K`
When the HTTP request is built
Then the request has method `POST` and header `Idempotency-Key: K`
And a `202` response is treated as success
And a call without `idempotencyKey` omits the header and keeps the previous behavior

## AC-034-21 — persistAndDispatchQuiz generates one key per submission attempt
Given a quiz submission attempt
When `persistAndDispatchQuiz` runs
Then it generates one UUID once for that attempt and sends it as the `Idempotency-Key`
And that same key is used for the attempt's POST request

## AC-034-22 — Failed submission retry reuses the key and a new attempt gets a new key
Given a submission attempt whose first POST fails
When the user retries the pending attempt
Then the retry sends the same `Idempotency-Key` value
And after a successful response a new submission attempt sends a different key

## AC-034-23 — No-encaja follow-up form sends and reuses its Idempotency-Key
Given the no-encaja follow-up form submits a valid message
When the request is sent
Then the POST includes a UUID `Idempotency-Key` header
And when the POST fails and the user retries the same pending attempt, the same key is reused
And after success a new follow-up attempt generates a new key
