# AC-033: /api/quiz-submit independent channel orchestration

## AC-033-27 — Valid submission attempts all three channels before responding
Given `RESEND_API_KEY`, `OPERATOR_EMAIL` (or `EMAIL_TO`) and `MAKE_QUIZ_WEBHOOK_URL` are configured
And a valid POST body
When `handleQuizSubmit` runs with a fetch double resolving `{ ok: true }`
Then exactly three outbound calls happen before the response: two to `https://api.resend.com/emails` and one to the Make webhook URL
And the visitor Resend call targets `lead.email` and the operator Resend call targets the operator mailbox

## AC-033-28 — Success response carries ok and the three channel flags
Given the same fully configured valid submission and all calls succeed
When `handleQuizSubmit` responds
Then the status is `200`
And the body is exactly `{ ok: true, crmSent: true, visitorEmailSent: true, operatorEmailSent: true }`

## AC-033-29 — Channels are independent in every failure direction
Given a configured valid submission
When any one channel fails (visitor email rejects, operator email rejects, or Make rejects / returns non-2xx)
Then the other two channels are still attempted
And the response status is `502` with error code `DELIVERY_FAILED` and per-channel boolean flags reflecting which succeeded

## AC-033-30 — Non-qualified lead triggers all three channels
Given a valid body with `encaja: false`
When `handleQuizSubmit` runs with all channels configured and succeeding
Then Make is called with `encaja: false`
And both Resend calls happen (visitor diagnostic and operator notice)
And the response is `200` with all three flags `true`

## AC-033-31 — Missing MAKE_QUIZ_WEBHOOK_URL returns 503 and still sends emails
Given Resend is configured and `MAKE_QUIZ_WEBHOOK_URL` is unset
When `handleQuizSubmit` handles a valid POST
Then no Make network call is made
And both Resend emails are still attempted
And the status is `503` with body `{ error: { code: 'MAKE_NOT_CONFIGURED', message }, crmSent: false, visitorEmailSent, operatorEmailSent }`

## AC-033-32 — Missing Resend config returns 503 and still forwards to Make
Given `RESEND_API_KEY` is unset and `MAKE_QUIZ_WEBHOOK_URL` is configured
When `handleQuizSubmit` handles a valid POST
Then no Resend call is made
And the Make webhook is still called once
And the status is `503` with body `{ error: { code: 'EMAIL_NOT_CONFIGURED', message }, crmSent, visitorEmailSent: false, operatorEmailSent: false }`
And when both configs are missing the status is `503` with `EMAIL_NOT_CONFIGURED` and no network call is made

## AC-033-33 — Delivery failure response is bounded and carries no PII or secrets
Given a configured valid submission and a channel failure
When `handleQuizSubmit` responds `502`
Then the body contains only `error.code`, `error.message` and the three boolean flags
And the body contains no email address, phone number, API key, webhook URL or upstream error text

## AC-033-34 — Method and payload errors make zero outbound calls
Given a non-POST request or an invalid POST body
When `handleQuizSubmit` handles it
Then the status is `405` or `400` respectively
And the fetch double is never called (no Make, no Resend, no Meta)
And `/api/quiz-noencaja` remains operator-email-only and returns `200 { ok: true }` on a valid follow-up submission
