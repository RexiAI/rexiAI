# AC-039-02: Expose Geo Country & Configurable Calendar URL Map in `/api/config`

## AC-039-05 — `/api/config` reads `x-vercel-ip-country` and parses `CALENDAR_URLS_BY_COUNTRY` + `CALENDAR_URL_DEFAULT`
Given `GET /api/config` with header `x-vercel-ip-country: mx`
And `CALENDAR_URLS_BY_COUNTRY='{"es":"https://cal.com/owner/30min","mx":"https://cal.com/partner-mx/30min","US":"https://cal.com/partner-us/30min"}'`
And `CALENDAR_URL_DEFAULT='https://cal.com/default/30min'`
When the handler responds
Then HTTP status is 200
And the JSON body contains `country: 'MX'`, `calendarUrlDefault: 'https://cal.com/default/30min'`, `calendarUrlsByCountry: { ES: 'https://cal.com/owner/30min', MX: 'https://cal.com/partner-mx/30min', US: 'https://cal.com/partner-us/30min' }`, and boolean `billingEnabled`
And response headers include `Cache-Control: private, no-store` and `Vary: x-vercel-ip-country`.

## AC-039-06 — `/api/config` falls back to `'ES'` when geo header is absent or blank
Given `GET /api/config` with no `x-vercel-ip-country` header (or whitespace-only value)
When the handler responds
Then HTTP status is 200
And the JSON body contains `country: 'ES'`.

## AC-039-07 — `/api/config` sanitizes malformed JSON, invalid keys, and non-HTTPS URLs
Given `CALENDAR_URLS_BY_COUNTRY` is malformed JSON (`'{not-json'`), a JSON array, or unset
And `CALENDAR_URL_DEFAULT` is `http://cal.com/insecure` or `javascript:alert(1)`
When `GET /api/config` responds
Then HTTP status is 200 without throwing
And `calendarUrlsByCountry` is `{}` and `calendarUrlDefault` is `null`
When `CALENDAR_URLS_BY_COUNTRY='{"MX":"https://cal.com/ok/30min","INVALID":"https://cal.com/bad-key","US":"http://cal.com/insecure"}'`
Then `calendarUrlsByCountry` contains only `{ MX: 'https://cal.com/ok/30min' }`.

## AC-039-08 — `/api/config` rejects non-GET methods
Given a `POST /api/config` request
When the handler runs
Then HTTP status is 405 Method Not Allowed.

## AC-039-09 — `useSiteConfig` exposes `country`, `calendarUrlDefault`, and `calendarUrlsByCountry` with fail-safe fallback
Given `/api/config` returns `{ billingEnabled: false, country: 'US', calendarUrlDefault: 'https://cal.com/default/30min', calendarUrlsByCountry: { US: 'https://cal.com/partner-us/30min' } }`
When `useSiteConfig()` settles
Then it returns `{ billingEnabled: false, country: 'US', calendarUrlDefault: 'https://cal.com/default/30min', calendarUrlsByCountry: { US: 'https://cal.com/partner-us/30min' }, ready: true }`
When `/api/config` fails with a network error or non-2xx status
Then `useSiteConfig()` settles to `{ billingEnabled: true, country: 'ES', calendarUrlDefault: null, calendarUrlsByCountry: {}, ready: true }`.
