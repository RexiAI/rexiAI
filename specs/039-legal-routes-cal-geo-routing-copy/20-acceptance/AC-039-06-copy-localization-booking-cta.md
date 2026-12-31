# AC-039-06: Country-Aware Hero & Quiz Copy Localization and `#booking` Single CTA

## AC-039-24 — Hero eyebrow omits Spain geography for MX and US visitors
Given `/api/config` returns `country: 'MX'` (or `country: 'US'`)
When `<Hero />` renders in Spanish (`es`)
Then `.hero-eyebrow` does not contain `'en España'` and renders `'Prevención de fuga de datos (DLP) y automatización segura · Pymes B2B'`
When `<Hero />` renders in English (`en`)
Then `.hero-eyebrow` does not contain `'in Spain'` and renders `'Data loss prevention (DLP) and secure automation · B2B SMEs'`.

## AC-039-25 — Hero eyebrow retains Spain geography for ES and non-Americas visitors
Given `/api/config` returns `country: 'ES'` (or `'FR'`)
When `<Hero />` renders in Spanish (`es`)
Then `.hero-eyebrow` contains `'en España'`
When `<Hero />` renders in English (`en`)
Then `.hero-eyebrow` contains `'in Spain'`.

## AC-039-26 — Quiz `normativa_brechas` option omits ENS and NIS2 for MX and US visitors
Given `/api/config` returns `country: 'MX'` (or `country: 'US'`)
When the quiz renders question `normativa_brechas` in Spanish (`es`) or English (`en`)
Then the `exigencia_normativa` option label does not contain `'ENS'` and does not contain `'NIS2'`
And its option value remains `'exigencia_normativa'` with unchanged scoring weight.

## AC-039-27 — Quiz `normativa_brechas` option retains ENS and NIS2 for ES visitors
Given `/api/config` returns `country: 'ES'`
When the quiz renders question `normativa_brechas` in Spanish (`es`) or English (`en`)
Then the `exigencia_normativa` option label contains `'ENS'` and `'NIS2'`.

## AC-039-28 — Home `#booking` section removes legacy manual-hours copy and renders a single `/quiz` CTA
Given `<BookingSection />` renders in Spanish (`es`) or English (`en`)
Then `#booking` does not contain `'horas manuales'` or `'annual manual hours'` or `'formulario anterior'` or `'legacy booking form'`
And `#booking` renders exactly one anchor link inside `.booking-cta-card__actions`, with `href="/quiz"`
And no direct `cal.com` secondary link or `.booking-cta-card__secondary` element exists in `#booking`.
