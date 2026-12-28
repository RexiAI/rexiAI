# AC-034: Cal.com webhook receiver

## AC-034-59 — Valid signed Cal.com event persists atomically before 200
Given `CAL_WEBHOOK_SECRET` is configured and a POST body carries a valid `X-Cal-Signature-256` HMAC
And the JSON has `triggerEvent = BOOKING_CREATED`, non-empty `payload.uid`, valid ISO `payload.startTime` and valid ISO `createdAt`
When `api/cal-webhook` handles the request
Then an `inbox_events` row is stored with `kind = 'calcom'`, `brand = 'rexiai'`, `trigger_event`, `booking_uid`, `start_time`, `source_created_at` and the raw payload
And the booking transition and applicable outbox jobs are committed in the same transaction
And the handler returns `200 { ok: true, duplicate: false }` only after that commit

## AC-034-60 — Unconfigured webhook secret fails closed
Given `CAL_WEBHOOK_SECRET` is unset or blank
When a POST to `/api/cal-webhook` arrives
Then the response status is `503` with `error.code = 'CAL_WEBHOOK_NOT_CONFIGURED'`
And no inbox row, transition or outbox job is written

## AC-034-61 — Missing or invalid HMAC signature is rejected before persistence
Given `CAL_WEBHOOK_SECRET` is configured
When a POST arrives with no `X-Cal-Signature-256` header or a wrong signature
Then the response status is `401` with `error.code = 'INVALID_SIGNATURE'`
And no inbox row, transition or outbox job is written
And valid signatures are compared against the hex HMAC-SHA256 of the raw body in constant time

## AC-034-62 — Invalid payload or method is rejected without persistence
Given a signed POST whose body is invalid JSON or has an unsupported `triggerEvent`, missing `payload.uid`, invalid `payload.startTime` or invalid `createdAt`
When the handler runs
Then the response status is `400` with `error.code = 'INVALID_EVENT'`
And a non-POST request returns `405` with `error.code = 'METHOD_NOT_ALLOWED'`
And nothing is persisted in either case

## AC-034-63 — Event id is stable and duplicate deliveries are no-ops
Given a valid signed Cal.com event is delivered twice with identical `triggerEvent`, `uid`, `createdAt` and `startTime`
When the second delivery arrives
Then both deliveries resolve to the same `rexiai:calcom:<sha256-prefix-32>` event id
And the second response is `200 { ok: true, duplicate: true }`
And there is still one inbox row, one transition and one job per applicable topic
And changing any of the four hashed fields changes the event id
