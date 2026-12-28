# AC-033: Resend delivery for both emails

## AC-033-24 — Operator notice payload is unchanged
Given a valid lead and configured Resend env vars
When the operator email is sent
Then the Resend payload has `to: ['<operator>']`, subject `[RexiAI Quiz] …`, the existing `<p>`-based HTML body and `reply_to` equal to the lead's email

## AC-033-25 — Visitor diagnostic is sent via Resend to the visitor
Given a valid lead with `email: 'ana@acme.es'` and configured Resend env vars
When the visitor email is sent
Then the Resend payload has `to: ['ana@acme.es']`
And `reply_to` equals the company mailbox (`info@rexi-ai.com` or configured `VITE_LEGAL_EMAIL`), never `ana@acme.es`
And `from` equals `RESEND_FROM` or `EMAIL_FROM` when set

## AC-033-26 — Resend config resolves env fallbacks and keeps error logs bounded
Given `RESEND_FROM` unset and `EMAIL_FROM` set, and `OPERATOR_EMAIL` unset and `EMAIL_TO` set
When Resend config is read
Then `from` is `EMAIL_FROM` and the operator recipient is `EMAIL_TO`
And when `VITE_LEGAL_EMAIL` is set the company reply mailbox uses it, otherwise it defaults to `info@rexi-ai.com`
And when Resend answers non-2xx the logged line is truncated (`[quiz-email] Resend HTTP <status>: <≤300 chars>`) and contains no API key, webhook URL or lead email
