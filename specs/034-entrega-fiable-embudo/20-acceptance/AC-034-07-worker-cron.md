# AC-034: Cron endpoint for the outbox worker

## AC-034-37 — Valid authenticated GET runs one batch and returns counts
Given `CRON_SECRET` is configured and the request has `Authorization: Bearer <CRON_SECRET>`
When `GET /api/cron/outbox` runs with one due job
Then the worker processes one batch
And the response status is `200` with numeric counts `{ claimed, sent, retried, dead_lettered }`
And the body contains no payload, email or other personal data

## AC-034-38 — Missing CRON_SECRET fails closed
Given `CRON_SECRET` is unset or blank
When `GET /api/cron/outbox` runs
Then the response status is `503` with `error.code = 'CRON_NOT_CONFIGURED'`
And no job is claimed or processed

## AC-034-39 — Missing or wrong Authorization fails closed
Given `CRON_SECRET` is configured
When the request has no Authorization header or a different Bearer value
Then the response status is `401` with `error.code = 'UNAUTHORIZED'`
And the comparison is constant-time and no job is claimed or processed

## AC-034-40 — Non-GET requests are rejected
Given a POST or DELETE request to `/api/cron/outbox`
When the handler runs
Then the response status is `405` with `error.code = 'METHOD_NOT_ALLOWED'`
And no job is claimed or processed

## AC-034-41 — External scheduler contract is documented and missing store fails closed
Given `vercel.json` and `README.md` are inspected
Then `vercel.json` declares no crons (Hobby cannot schedule subdaily)
And README documents the free cron-job.org GET job for `/api/cron/outbox` every minute with `Authorization: Bearer <CRON_SECRET>`
And given `DATABASE_URL` is unset, a valid authenticated GET returns `503` with `error.code = 'DELIVERY_STORE_NOT_CONFIGURED'` and processes nothing
