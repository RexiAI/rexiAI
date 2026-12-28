# AC-034: Meta CAPI consumers

## AC-034-53 — meta.complete sends CompleteRegistration with deterministic event_id
Given a `meta.complete` job for inbox event `E`
When the Meta CAPI consumer sends it
Then the CAPI `data[0].event_name` is `CompleteRegistration`
And `data[0].event_id` equals `E`
And retries reuse the same `event_name` and `event_id`

## AC-034-54 — meta.lead sends Lead only for qualified leads
Given a qualified submission (`encaja: true`) queued a `meta.lead` job for event `E`
When the Meta CAPI consumer sends it
Then `data[0].event_name` is `Lead` and `data[0].event_id` equals `E`
And a non-qualified submission has no `meta.lead` job and no Lead CAPI request is made

## AC-034-55 — meta.schedule uses the applied booking version event_id
Given a `meta.schedule` job created by a scheduled or rescheduled Cal.com event with version event id `V`
When the Meta CAPI consumer sends it
Then `data[0].event_name` is `Schedule`
And `data[0].event_id` equals `V`
And a cancellation emits no `meta.schedule` request

## AC-034-56 — User data is hashed and tracking fields are carried
Given a Meta job payload with email `User@Example.com`, phone `+34 600-123-456`, `fbp`, `fbc` and `event_source_url`
When the CAPI body is built
Then `user_data.em` is the SHA-256 hex of `user@example.com` and `user_data.ph` is the SHA-256 hex of `34600123456`
And raw email and phone do not appear in the request body
And `fbp`, `fbc` and `event_source_url` are included when present
And `action_source = 'website'` and `event_time` is the event timestamp in epoch seconds

## AC-034-57 — Meta errors and missing configuration are classified
Given the Graph API returns 500 or 429, or the request throws/times out
When the consumer handles the response
Then it returns a transient failure
And HTTP 400 or 422 returns a permanent failure
And HTTP 401 or 403 is transient
And missing `META_CAPI_TOKEN` or `META_PIXEL_ID` returns a transient failure `META_NOT_CONFIGURED`

## AC-034-58 — Meta token and personal data never leak into logs or last_error
Given a failed Meta request whose upstream body contains token fragments or user data
When the consumer records the failure
Then logs and `last_error` contain only a code/status and never the access token, raw email/phone or upstream body
And the consumer checks `dedupStore.alreadyProcessed` and calls `markProcessed` with key `meta:<event_name>:<event_id>`
