# AC-039-04: Dynamic Cal.com URL Geo-Routing on `/resultado`

## AC-039-15 — `resolveCalendarEmbedUrl` resolves any configured country from `calendarUrlsByCountry`
Given `calendarUrlsByCountry = { ES: 'https://cal.com/owner/30min', MX: 'https://cal.com/partner-mx/30min', US: 'https://cal.com/partner-us/30min', CO: 'https://cal.com/partner-co/30min' }`
And `defaultUrl = 'https://cal.com/default/30min'`
When `resolveCalendarEmbedUrl({ country: 'mx', calendarUrlsByCountry, defaultUrl })` is called
Then it returns `'https://cal.com/partner-mx/30min'`
When `resolveCalendarEmbedUrl({ country: ' CO ', calendarUrlsByCountry, defaultUrl })` is called
Then it returns `'https://cal.com/partner-co/30min'`.

## AC-039-16 — `resolveCalendarEmbedUrl` falls back to `defaultUrl` when country is not in the map
Given `calendarUrlsByCountry = { ES: 'https://cal.com/owner/30min' }`
And `defaultUrl = 'https://cal.com/default/30min'`
When `resolveCalendarEmbedUrl({ country: 'FR', calendarUrlsByCountry, defaultUrl })` or `resolveCalendarEmbedUrl({ country: '', calendarUrlsByCountry, defaultUrl })` is called
Then it returns `'https://cal.com/default/30min'`.

## AC-039-17 — `resolveCalendarEmbedUrl` falls back to `CALENDAR_EMBED_URL` when map entry and `defaultUrl` are missing or unsafe
Given `calendarUrlsByCountry = { MX: 'http://cal.com/insecure' }`
And `defaultUrl = 'javascript:alert(1)'` (or `null`)
When `resolveCalendarEmbedUrl({ country: 'MX', calendarUrlsByCountry, defaultUrl })` is called
Then it returns `CALENDAR_EMBED_URL`.

## AC-039-18 — `buildCalendarConfig` builds both `calLink` and prefilled Plan B `link` from resolved URL
Given a qualified `FunnelStoredResult` with `name: 'Ana'`, `email: 'ana@acme.mx'`, `phone: '+52 5512345678'`
When `buildCalendarConfig(result, 'https://cal.com/partner-mx/30min')` runs
Then `config.calLink` is `'partner-mx/30min'`
And `config.link` starts with `'https://cal.com/partner-mx/30min'` and contains prefilled `name`, `email`, and `attendeePhoneNumber` query parameters.

## AC-039-19 — `initResultadoPage` prefers user-confirmed `result.country` over IP-detected `/api/config` country
Given `localStorage` contains a qualified `FunnelStoredResult` with `country: 'MX'`
And `/api/config` returns `{ country: 'ES', calendarUrlDefault: 'https://cal.com/default/30min', calendarUrlsByCountry: { ES: 'https://cal.com/owner/30min', MX: 'https://cal.com/partner-mx/30min' } }` (VPN mismatch)
When `initResultadoPage` mounts the qualified calendar
Then the calendar embed and Plan B link resolve to `'https://cal.com/partner-mx/30min'`
And when `result.country` is absent, `initResultadoPage` falls back to `/api/config` `country` (or `'ES'` if `/api/config` fails).
