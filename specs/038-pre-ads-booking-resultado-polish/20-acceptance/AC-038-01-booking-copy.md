# AC-038-01: Align `#booking` CTA copy (ES/EN) with the DLP diagnostic in `/quiz`

## AC-038-01 — Spanish `#booking` CTA copy aligns with DLP diagnostic and drops obsolete manual-hours text
Given the landing page rendered in Spanish (`es`)
When the `#booking` section is inspected
Then the `.booking-cta-card__body` text describes the free data-exposure / DLP diagnostic on `/quiz` and booking on Cal.com
And the `#booking` section text does not contain `"horas manuales"` (case-insensitive)
And the `#booking` section text does not contain `"4 áreas"` (case-insensitive)

## AC-038-02 — English `#booking` CTA copy aligns with DLP diagnostic and drops obsolete manual-hours text
Given the landing page rendered in English (`en`)
When the `#booking` section is inspected
Then the `.booking-cta-card__body` text describes the free data-exposure / DLP diagnostic on `/quiz` and booking on Cal.com
And the `#booking` section text does not contain `"manual hours"` (case-insensitive)
And the `#booking` section text does not contain `"4 exposure areas"` (case-insensitive)

## AC-038-03 — `#booking` preserves `/quiz` primary CTA and configurable Cal.com secondary CTA
Given the landing page rendered in Spanish (`es`) or English (`en`)
When the `#booking` CTA actions are inspected
Then the primary CTA link points to `/quiz`
And the secondary CTA link points to `VITE_CALENDAR_DIRECT_URL` when configured or `https://cal.com/daniel-bueno-pacheco` by default
And no `.booking-widget` is rendered
