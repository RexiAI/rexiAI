# AC-039-07: E2E Verification for Legal Routes, Geo-Routing & Localized Copy

## AC-039-29 — E2E verifies HTTP 200 and rendered legal headings on `/privacy`, `/legal`, and `/aviso-legal`
Given the built site is served at `REXI_E2E_SITE_URL`
When the E2E script requests `/privacy`, `/legal`, and `/aviso-legal`
Then each route returns HTTP 200
And each route renders its legal page `<h1>` heading in Chromium without redirecting to a 404 page.

## AC-039-30 — E2E verifies `country=ES` hero copy, `#booking` single CTA, quiz options, and ES Cal.com routing
Given `/api/config` is intercepted to return `{ billingEnabled: true, country: 'ES', calendarUrlDefault: 'https://cal.com/default-fallback/30min', calendarUrlsByCountry: { ES: 'https://cal.com/owner-es/30min', MX: 'https://cal.com/partner-mx/30min', US: 'https://cal.com/partner-us/30min' } }`
When the E2E script visits `/`, `/quiz`, and completes the quiz to `/resultado`
Then `/` renders `'en España'` in `.hero-eyebrow`, renders exactly 1 CTA to `/quiz` in `#booking`, and omits `'horas manuales'`
And `/quiz` displays `'ENS'` and `'NIS2'` in `normativa_brechas` and pre-selects `#quiz-country = 'ES'`
And `/resultado` resolves `'https://cal.com/owner-es/30min'` in the Cal.com link/embed.

## AC-039-31 — E2E verifies `country=MX`, `country=US`, and unmapped country fallback routing & localized copy
Given `/api/config` is intercepted with `calendarUrlDefault: 'https://cal.com/default-fallback/30min'` and `calendarUrlsByCountry: { ES: 'https://cal.com/owner-es/30min', MX: 'https://cal.com/partner-mx/30min', US: 'https://cal.com/partner-us/30min' }`
When the E2E script simulates `country: 'MX'` and then `country: 'US'`
Then `/` omits `'en España'` and `'in Spain'` from `.hero-eyebrow`
And `/quiz` omits `'ENS'` and `'NIS2'` from `normativa_brechas` and pre-selects `#quiz-country` to `'MX'` (or `'US'`)
And `/resultado` resolves `'https://cal.com/partner-mx/30min'` for `MX` and `'https://cal.com/partner-us/30min'` for `US`
When the E2E script simulates an unmapped country (`country: 'CO'`)
Then `/resultado` resolves `'https://cal.com/default-fallback/30min'`.
