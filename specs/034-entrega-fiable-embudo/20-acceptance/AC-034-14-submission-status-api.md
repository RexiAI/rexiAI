# AC-034: Submission status API

## AC-034-77 — Status returns per-channel state and job traceability for one event
Given an ingested quiz event `E` with some jobs sent and some pending
When `GET /api/submissions/E` runs
Then the response status is `200` with `event_id = E`
And `channels` has the keys `email_visitor`, `email_operator`, `crm_contact`, `crm_opportunity`, `meta_complete`, `meta_lead`, `meta_schedule` and `crm_booking`
And each channel is `accepted`, `delivered`, `dead_letter` or `not_applicable` independently
And `jobs` lists `{ topic, status, attempts, last_error_code }` for every job of `E`

## AC-034-78 — Milestones reflect the three delivery groups and absent topics are not applicable
Given a quiz event whose both email jobs are sent, CRM contact and opportunity sent, and Meta jobs not yet sent
When the status endpoint runs
Then `milestones` contains `accepted`, `email_delivered` and `crm_synced` and does not contain `meta_sent`
And after all applicable Meta jobs are sent it contains `meta_sent` as the last milestone
And a no-encaja event with its `email.operator` job sent contains `accepted` and `email_delivered` and reports `not_applicable` for visitor email, CRM and Meta channels
And a Cal.com event reports `not_applicable` for the email, quiz CRM and quiz Meta channels

## AC-034-79 — Invalid, unknown and wrong-method status requests
Given a request with a missing or blank id
When the status endpoint runs
Then the response status is `400` with `error.code = 'INVALID_EVENT_ID'`
And an unknown event id returns `404` with `error.code = 'SUBMISSION_NOT_FOUND'`
And a non-GET request returns `405` with `error.code = 'METHOD_NOT_ALLOWED'`
And when the delivery store is unconfigured it returns `503 DELIVERY_STORE_NOT_CONFIGURED`

## AC-034-80 — Status response excludes personal data, tokens and provider bodies
Given an event whose jobs have failed with provider bodies containing personal data or secrets
When `GET /api/submissions/E` runs
Then the response contains no payload, lead name, email, phone, message, token, webhook URL or provider body
And every `last_error_code` is an allowlisted code such as `HTTP_400`, `HTTP_500`, `NETWORK`, `NOT_CONFIGURED`, `INVALID_PAYLOAD` or `CRM_CONTACT_NOT_FOUND`
And the response sets `Cache-Control: no-store`

## AC-034-81 — A dead-letter channel is visible while siblings stay delivered
Given event `E` has `email.visitor` delivered and `meta.complete` in `dead_letter`
When `GET /api/submissions/E` runs
Then the `meta_complete` channel is `dead_letter` and the `email_visitor` channel is still `delivered`
And the dead-letter job appears in `jobs` with a `last_error_code`
And the event is traceable by `event_id` without changing the delivered channel
