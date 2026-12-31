# AC-039-05: Configurable Multi-Secret Cal.com Webhook Support for CAPI Tracking

## AC-039-20 — Webhook accepts valid booking signed with primary `CAL_WEBHOOK_SECRET`
Given `CAL_WEBHOOK_SECRET='primary-secret'` and `CAL_WEBHOOK_SECRETS='partner-a-secret, partner-b-secret'`
When a `POST /api/cal-webhook` `BOOKING_CREATED` payload from any partner's event type is signed with HMAC-SHA256 using `'primary-secret'`
Then HTTP status is 200 with `{ ok: true, duplicate: false }`
And `store.applyBookingEvent` is called with `brand: 'rexiai'`, `kind: 'calcom'`, and the attendee email.

## AC-039-21 — Webhook accepts valid booking signed with any secret in `CAL_WEBHOOK_SECRETS`
Given `CAL_WEBHOOK_SECRET='primary-secret'` and `CAL_WEBHOOK_SECRETS='partner-a-secret, , partner-b-secret '`
When a `POST /api/cal-webhook` `BOOKING_CREATED` payload is signed with HMAC-SHA256 using `'partner-b-secret'`
Then HTTP status is 200 with `{ ok: true, duplicate: false }`
And `store.applyBookingEvent` is called with `brand: 'rexiai'`, `kind: 'calcom'`, and the normalized booking UID and startTime.

## AC-039-22 — Webhook rejects invalid signature when no configured secret matches
Given `CAL_WEBHOOK_SECRET='primary-secret'` and `CAL_WEBHOOK_SECRETS='partner-a-secret,partner-b-secret'`
When `POST /api/cal-webhook` arrives with an `x-cal-signature-256` signed with `'wrong-secret'` (or empty header)
Then HTTP status is 401 with `code: 'INVALID_SIGNATURE'`
And `store.applyBookingEvent` is not called.

## AC-039-23 — Webhook returns 503 only when no webhook secret is configured
Given neither `CAL_WEBHOOK_SECRET` nor any non-empty entry in `CAL_WEBHOOK_SECRETS` is set
When `POST /api/cal-webhook` is called
Then HTTP status is 503 with `code: 'CAL_WEBHOOK_NOT_CONFIGURED'`.
