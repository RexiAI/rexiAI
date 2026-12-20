# AC-024-06: Proof section — 3 verifiable authority pillars (strict NDA)

## AC-024-17 — Proof renders 3 verifiable B2B engineering & compliance pillars
Given the landing page rendered in `es` or `en` locale
When the `#proof` section is inspected
Then `h2.section-title` renders ES `Por qué confiar el acceso a tus sistemas` (and EN equivalent)
And `.proof__list` contains exactly 3 `.proof__pillar` items with matching IDs across locales (`critical-systems`, `cissp-leadership`, `legal-ownership`)
And Pillar 1 names Open Digital Services (Grupo Santander, cybersecurity team), Grupo BME, and Verisure España (+10 years)
And Pillar 2 names CISSP-certified technical leadership in Microsoft environments with full identity/credentials shared under NDA on the initial call
And Pillar 3 names NDA, GDPR art. 28 data processing agreement, and 100% client account ownership of code, policies, and data

## AC-024-18 — Proof eliminates tax-advisor showcase and apology intro
Given the landing page rendered in `es` or `en` locale
When `#proof` is inspected
Then no anchor points to `tax-advisor`
And the text does not contain `Todavía no hay logos`, `No client logos yet`, or `tax-advisor`

## AC-024-19 — Proof strictly enforces NDA prohibition on partner identity and employer
Given the landing page rendered in `es` or `en` locale
When the full text and HTML of `#proof` (and the entire page) are scanned
Then Pillar 2 references the technical partner solely via the approved anonymous CISSP-certified specialist phrasing with NDA disclosure on the initial call
And no partner personal name, current employer, or photo (`<img>` inside `#proof`) appears anywhere
