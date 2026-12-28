# AC-034: Airtable CRM consumers

## AC-034-47 — Contact job creates a record with Quiz Event ID when absent
Given a `crm.contact` job for event `E` and Airtable filter result is empty
When the consumer runs
Then it POSTs a record to the configured Contacts table
And the record uses the real template columns: `First Name = nombre`, `Email = email`, `Phone = telefono`, `Estimated Value = coste_oportunidad` and `Quiz Event ID = E`
And a non-qualified lead also sets `Title = no_califica`
And no invented field names from the raw webhook payload are sent to Airtable

## AC-034-48 — Contact job updates the existing record and never creates a second one
Given Airtable returns one existing record for `{Quiz Event ID}='E'`
When `crm.contact` runs again for `E`
Then it PATCHes that record by id
And it issues no POST create request

## AC-034-49 — Opportunity job upserts by Source Event ID and only for qualified leads
Given a qualified lead (`encaja: true`) created a `crm.opportunity` job for event `E`
When the consumer runs
Then it searches Opportunities with `filterByFormula={Source Event ID}='E'`
And it creates a record with `Source Event ID = E` when absent or PATCHes the existing record when present
And a non-qualified submission never has a `crm.opportunity` job

## AC-034-50 — Booking job updates the matching Contact and fails permanently when missing
Given a `crm.booking` job with attendee email and booking fields
When a Contact matches `LOWER({Email})` case-insensitively
Then the consumer PATCHes the real columns `Booking UID`, `Booking Status` (`scheduled` for created/rescheduled, `cancelled` for cancellation), `Booking Start` and `Booking Event Key`
And it never reads or writes `Last Name`
And when no Contact matches it returns a permanent failure `CRM_CONTACT_NOT_FOUND` and creates no Contact

## AC-034-51 — Airtable errors and missing configuration are classified safely
Given the Airtable API returns 429 or 5xx, or the request throws/times out
When the consumer handles the response
Then it returns a transient failure
And 400 or 422 returns a permanent failure, while 401, 403 and 404 are transient
And missing `AIRTABLE_API_KEY` or `AIRTABLE_BASE_ID` returns a transient failure `CRM_NOT_CONFIGURED`
And logs or `last_error` contain no token, personal data or provider response body

## AC-034-52 — Airtable requests are authenticated and formula values are encoded
Given the Airtable consumer builds search and update requests
When a record lookup is issued
Then the request uses `Authorization: Bearer <AIRTABLE_API_KEY>` and JSON content type
And the filter formula URL-encodes the event id or email and escapes single quotes
