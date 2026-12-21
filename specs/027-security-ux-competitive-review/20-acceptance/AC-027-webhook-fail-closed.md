# AC-027 Task 3 — Stripe webhook fail-closed handling

## AC-027-06 — Missing webhook secret fails closed with 503
Given `STRIPE_WEBHOOK_SECRET` is unset or blank
When a POST request reaches `api/stripe-webhook.ts`
Then the response status is `503` with error code `NOT_CONFIGURED` and a static message
And no Stripe event construction, calendar write, email send, or Stripe customer call occurs.

## AC-027-07 — Missing or invalid signature is rejected without processing
Given `STRIPE_WEBHOOK_SECRET` is configured
When `api/stripe-webhook.ts` receives a POST with no `stripe-signature` header, or with a signature whose `constructEvent` throws a message containing `WEBHOOK_SENTINEL`
Then the response status is `400` with error code `INVALID_SIGNATURE` and a static message that does not contain `WEBHOOK_SENTINEL`
And no booking, calendar, email, or Stripe side effect occurs
And the thrown error detail is logged server-side.

## AC-027-08 — Valid events and recorded-billing fail-closed behavior remain intact
Given `STRIPE_WEBHOOK_SECRET` is configured and `constructEvent` returns a valid `checkout.session.completed` event
When the webhook runs
Then the existing booking/dedup path runs and responds `200`
And `api/bookings/recorded-billing.ts` still returns `503 NOT_CONFIGURED` when `RECORDED_BILLING_TOKEN` is unset, `401 UNAUTHORIZED` on a wrong bearer token, compares the bearer token in constant time, and performs the auth check before body parsing and any Stripe call.
