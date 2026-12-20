Condition: Booking qualification inputs vs guidance callout (Task 8)
Options: Surface B2B qualification guidance callout without API schema change vs add backend-persisted fields
Chosen: Surface B2B qualification guidance callout without changing /api/bookings or /api/checkout schema
Why: Most conservative reversible option in autopilot mode; preserves existing booking API contract
Reversibility: Reversible via follow-up spec or PR review
At: 2026-12-20T18:16:31Z

Condition: English alternate locale code (Task 2)
Options: og:locale:alternate=en_GB (euro pricing) vs en_US
Chosen: og:locale=es_ES and og:locale:alternate=en_GB with euro pricing in both locales
Why: Demolition list removes en_US focus; en_GB aligns with European B2B English buyers
Reversibility: Reversible via 1-line locale update in PR review
At: 2026-12-20T18:16:31Z

