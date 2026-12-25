# AC-027 Task 2 — Static client error envelopes

## AC-027-03 — Availability and config failures return static messages
Given availability config loading or parsing throws an error whose message contains the unique sentinel `UPSTREAM_SENTINEL_AVAILABILITY`
When `api/availability.ts` or `api/bookings/config.ts` handles the request
Then the response status is `500` and the error code is `CONFIG_ERROR`
And the response `error.message` is a static non-empty string that does not contain the sentinel
And the server log contains the sentinel from the caught error.

## AC-027-04 — Checkout and recorded-billing failures return static messages
Given Stripe session creation or free-hour lookup throws an error whose message contains the unique sentinel `UPSTREAM_SENTINEL_STRIPE`
When `api/bookings/checkout.ts` or `api/bookings/recorded-billing.ts` handles the request
Then the response status is `500` and the error code is `STRIPE_ERROR`
And the response `error.message` is a static non-empty string that does not contain the sentinel
And the server log contains the sentinel from the caught error.

## AC-027-05 — Stripe webhook failures return static messages and log causes
Given the Stripe webhook is handling a verified event and calendar, email, or free-hour processing throws an error whose message contains the unique sentinel `UPSTREAM_SENTINEL_WEBHOOK`
When `api/stripe-webhook.ts` responds
Then the response status is `500` with code `GCAL_ERROR`, `EMAIL_ERROR`, or `STRIPE_ERROR` for the matching failure
And the response `error.message` is a static non-empty string that does not contain the sentinel
And a signature verification error returns `400` with code `INVALID_SIGNATURE` and a static message that does not contain the thrown message
And the server log contains the sentinel from the caught error
And no `res.status(...).json(...)` in `api/availability.ts`, `api/bookings/config.ts`, `api/bookings/checkout.ts`, `api/bookings/recorded-billing.ts`, or `api/stripe-webhook.ts` passes `errorText(...)` or `e.message` as a response message
And `api/bookings/direct.ts` and `api/_lib/rescheduleErrors.ts` retain their existing static error envelopes.
