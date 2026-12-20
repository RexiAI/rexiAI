# AC-024-05: Pricing section — 2 closed-scope B2B cards and posture-review callout

## AC-024-14 — Pricing renders 2 closed-scope B2B cards with euro figures in both locales
Given the landing page rendered in `es` and `en` locales
When the `#pricing` section is inspected
Then `h2.section-title` renders ES `Alcance cerrado, sin sorpresas` (and EN equivalent) with the closed-project framing note
And `.pricing-block` contains exactly 2 `.pricing-cell` cards
And the entry-point card (`.pricing-cell--featured`) displays `3.000\u00A0€ + IVA` in ES (`€3,000 + VAT` in EN) as a single `.pricing__figure` text node, specifying 25-150 employees, 10 business days delivery, and custom quote for 250+
And the implementation card displays `A medida` / `Custom quote`, anchors full DLP implementation from `7.500\u00A0€ + IVA` (`€7,500 + VAT`), and states the `1.500\u00A0€` (`€1,500`) diagnostic credit

## AC-024-15 — Pricing renders optional quarterly/biannual automated DLP posture-review callout
Given the landing page rendered in `es` or `en` locale
When the footer callout `.pricing__callout` inside `#pricing` is inspected
Then it describes optional quarterly or biannual automated DLP posture reviews
And it explicitly states there is no heavy monthly retainer and no unnecessary 24/7 SOC cost

## AC-024-16 — Pricing eliminates all legacy freelancer anchors and USD figures
Given the landing page rendered in `es` and `en` locales
When the entire rendered page text is scanned for monetary figures
Then only the public B2B euro figures (`3.000\u00A0€`, `7.500\u00A0€`, `1.500\u00A0€` in ES; `€3,000`, `€7,500`, `€1,500` in EN) appear
And no hourly rate (`/hora`, `/hour`), no `1.200`, no `600`, and no `$` symbol appear anywhere on the page
