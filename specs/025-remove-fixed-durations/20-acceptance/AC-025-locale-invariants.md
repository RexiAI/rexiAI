# AC-025: Locale parity, zero-fixed-duration, and formatting invariants

## AC-025-07 — Neither ES nor EN locale contains any forbidden fixed delivery duration or contradictory 24 h proposal turnaround
Given all string leaves collected recursively from `es` and `en`
When scanning every leaf case-insensitively
Then no leaf matches `/2 semanas|4-6 semanas|2 weeks|4-6 weeks|10 días laborables|10 business days/i`
And no leaf matches `/\b24\s*h\b/i` or `/\b24\s*hours\b/i`
And `es.contact.body` still preserves the `"24 horas laborables"` email response SLA

## AC-025-08 — ES and EN locales preserve key parity, zero em/en-dashes, zero public currency figures, and 48 h booking alignment
Given the `es` and `en` locale dictionaries
When validating structural parity and formatting invariants
Then `es` and `en` have identical nested key paths and non-empty string leaves
And no string leaf in `es` or `en` contains `"—"`, `"–"`, `"€"`, `"$"`, or matches `/\bEUR\b/`
And `es.booking.narrativePaid`, `es.booking.stepsFree`, `es.booking.stepsPaid`, `en.booking.narrativePaid`, `en.booking.stepsFree`, and `en.booking.stepsPaid` all reference `"48"`
