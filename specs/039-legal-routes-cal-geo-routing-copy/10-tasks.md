# Tasks — 039 Legal Routes 404 Fix, Cal.com Geo-Routing & Copy Localization

Design: `specs/039-legal-routes-cal-geo-routing-copy/15-design.md`

## Task 1 — Legal routes HTTP 200 in production and local preview

**Acceptance file:** `20-acceptance/AC-039-01-legal-routes.md`

- Add explicit SPA rewrites in `vercel.json` so `/privacy`, `/privacidad`, `/legal`, and `/aviso-legal` resolve directly to `/index.html` with HTTP 200 (before the catch-all rewrite, without interfering with `/api/*` or funnel HTML entrypoints `/quiz`, `/resultado`, `/gracias`).
- Extend `src/funnel/routes.ts` (used by `vite.config.ts` `funnelRoutesPlugin` in both `vite dev` and `vite preview`) so `/privacy`, `/privacidad`, `/legal`, and `/aviso-legal` (with or without trailing slash or query string) resolve to `/index.html` and return HTTP 200 in local preview/build verification.
- Keep `src/pages/routing.ts` (`isPrivacyPath`, `isLegalNoticePath`) and `src/App.tsx` rendering `<Privacy />` for `/privacy` and `/privacidad` and `<LegalNotice />` for `/legal` and `/aviso-legal`.

## Task 2 — Expose geo country and configurable calendar URL map in `/api/config`

**Acceptance file:** `20-acceptance/AC-039-02-api-config-geo.md`

- Update `api/config.ts` to read `req.headers['x-vercel-ip-country']` (case-insensitive header lookup, trimmed and uppercased ISO-3166 alpha-2 code; fallback `'ES'` when missing, empty, or invalid).
- Read two server-side environment variables in `api/config.ts` (no hardcoded country-to-URL mapping in code):
  - `CALENDAR_URLS_BY_COUNTRY`: JSON object mapping ISO-3166 alpha-2 country codes (keys trimmed and uppercased, matching `/^[A-Z]{2}$/`) to `https://` Cal.com URLs sanitized via `toSafeHttpsUrl`. Malformed JSON, non-object JSON, or unset env fails safe to `{}` without throwing; entries with invalid country keys or non-`https://` URLs are dropped.
  - `CALENDAR_URL_DEFAULT`: optional server-side default `https://` Cal.com URL sanitized via `toSafeHttpsUrl` (`null` when unset, blank, or non-`https:`).
- Return HTTP 200 JSON `{ billingEnabled, country, calendarUrlDefault, calendarUrlsByCountry }` with `Cache-Control: private, no-store` and `Vary: x-vercel-ip-country` headers so edge and browser caches never serve one country's config to another.
- Extend `src/hooks/useSiteConfig.ts` (`SiteConfig`) to include `country: string` (default `'ES'`), `calendarUrlDefault: string | null` (default `null`), and `calendarUrlsByCountry: Record<string, string>` (default `{}`), with fail-safe fallback `{ billingEnabled: true, country: 'ES', calendarUrlDefault: null, calendarUrlsByCountry: {}, ready: true }` on network error, non-2xx response, or timeout.
- Document `CALENDAR_URLS_BY_COUNTRY` and `CALENDAR_URL_DEFAULT` in `.env.example` as server-only environment variables (never `VITE_`-prefixed).

## Task 3 — Quiz contact form country selector/confirmation and persistence

**Acceptance file:** `20-acceptance/AC-039-03-quiz-country-selector.md`

- Add a country confirmation field (`<select id="quiz-country" name="country" class="funnel-select">` with associated `<label id="label-country" for="quiz-country">`) to `#quiz-form` in `quiz.html`, offering selectable country codes (`ES`, `MX`, `US`, `CO`, `AR`, `PT`, `FR`, `GB`, `OTHER`) with localized ES/EN labels in `src/i18n/quizMessagesEs.ts`, `src/i18n/quizMessagesEn.ts`, and `src/funnel/quizPageI18n.ts`.
- On quiz initialization (`src/funnel/quizPage.ts`), fetch `/api/config` (with timeout and fail-safe fallback `country: 'ES'`), store detected `country` in `QuizState`, pre-select `#quiz-country` from detected `country` (falling back to `'ES'` if not in the option list), and pre-select `#quiz-phone-prefix` to the matching dialing code (`ES` → `+34`, `MX` → `+52`, `US` → `+1`, `CO` → `+57`, `AR` → `+54`, `PT` → `+351`, `FR` → `+33`, `GB` → `+44`).
- Sync `#quiz-phone-prefix` → `#quiz-country` when the user changes the phone prefix, unless the user has manually changed `#quiz-country` (preserving manual VPN override).
- Persist the confirmed `country` in `FunnelStoredResult` (`src/funnel/storage.ts`, `src/funnel/quizPageSubmit.ts`) and include `country` in `buildQuizPayload` (`src/funnel/quizPayload.ts`).

## Task 4 — Dynamic Cal.com URL geo-routing on `/resultado`

**Acceptance file:** `20-acceptance/AC-039-04-cal-geo-routing.md`

- Export a pure generic resolver `resolveCalendarEmbedUrl({ country, calendarUrlsByCountry, defaultUrl })` in `src/funnel/config.ts` with zero hardcoded country-to-URL branching:
  - Normalizes `country` (`trim().toUpperCase()`).
  - Returns `toSafeHttpsUrl(calendarUrlsByCountry?.[normalizedCountry])` when present and valid.
  - Otherwise falls back to `toSafeHttpsUrl(defaultUrl)` when present and valid.
  - Otherwise falls back to `CALENDAR_EMBED_URL`.
- Update `buildCalendarConfig(result, calendarEmbedUrl = CALENDAR_EMBED_URL)` in `src/funnel/calendarEmbed.ts` so both `calLink` (inline Cal.com embed) and `link` (Plan B fallback URL with prefill) derive from `calendarEmbedUrl`.
- Update `src/funnel/resultadoPage.ts` to fetch `/api/config` (with timeout + fail-safe fallback) before mounting the qualified calendar, resolve effective country as `result.country || config.country || 'ES'`, and pass `resolveCalendarEmbedUrl({ country: effectiveCountry, calendarUrlsByCountry: config.calendarUrlsByCountry, defaultUrl: config.calendarUrlDefault })` to `buildCalendarConfig`.

## Task 5 — Configurable multi-secret Cal.com webhook support for CAPI tracking

**Acceptance file:** `20-acceptance/AC-039-05-cal-webhook-partner.md`

- Update `api/cal-webhook.ts` signature validation to accept HMAC-SHA256 signatures matching `CAL_WEBHOOK_SECRET` (existing primary/shared secret) OR any secret listed in optional `CAL_WEBHOOK_SECRETS` (comma-separated list of additional/partner webhook secrets, trimmed, empty entries ignored), verified in constant time via `safeEqualStrings`.
- Return HTTP 503 (`CAL_WEBHOOK_NOT_CONFIGURED`) only when neither `CAL_WEBHOOK_SECRET` nor any non-empty entry in `CAL_WEBHOOK_SECRETS` is configured; return HTTP 401 (`INVALID_SIGNATURE`) when the header is missing or matches no configured secret.
- Confirm normalized partner booking payloads (`BOOKING_CREATED`, `BOOKING_RESCHEDULED`, `BOOKING_CANCELLED`) persist via `store.applyBookingEvent` with `brand: 'rexiai'` and `kind: 'calcom'` regardless of organizer/host email, keeping downstream Meta CAPI and CRM outbox consumers intact.
- Document `CAL_WEBHOOK_SECRETS` in `.env.example` as an optional server-only variable.

## Task 6 — Country-aware hero & quiz copy localization and `#booking` single CTA cleanup

**Acceptance file:** `20-acceptance/AC-039-06-copy-localization-booking-cta.md`

- Localize `Hero` (`src/components/Hero.tsx` + pure helper): when `useSiteConfig().country` is `'MX'` or `'US'`, render the hero eyebrow without `"en España"` (ES: `'Prevención de fuga de datos (DLP) y automatización segura · Pymes B2B'`) and without `"in Spain"` (EN: `'Data loss prevention (DLP) and secure automation · B2B SMEs'`). Keep `"en España"` / `"in Spain"` for `'ES'` and all other countries.
- Localize quiz question `normativa_brechas` option `exigencia_normativa` (`src/funnel/quizPageView.ts`, `src/funnel/quizFlow.ts`, `src/i18n/quizMessagesEs.ts`, `src/i18n/quizMessagesEn.ts`): when detected `country` is `'MX'` or `'US'`, render the Americas variant without `ENS` or `NIS2` (ES: `'Presión normativa o de clientes (ISO 27001, SOC 2, privacidad de datos, auditorías o cuestionarios)'`, EN: `'Regulatory or client pressure (ISO 27001, SOC 2, data privacy, audits, or questionnaires)'`). Keep the Spain/EU wording (`ISO 27001, NIS2, ENS, RGPD/GDPR...`) for `'ES'` and other countries.
- Clean up `src/components/BookingSection.tsx`:
  - Remove legacy copy mentioning `"horas manuales perdidas al año"` / `"annual manual hours lost"` and `"Hemos sustituido el formulario anterior"` / `"We retired the legacy booking form"`.
  - Remove the secondary direct Cal.com CTA (`booking-cta-card__secondary`, `DEFAULT_CAL_DIRECT_URL`, `resolveCalDirectUrl`) so `#booking` renders a single CTA `<a href="/quiz" className="booking-cta-card__primary">` pointing to `/quiz`.

## Task 7 — E2E verification for legal routes, geo-routing, and localized copy

**Acceptance file:** `20-acceptance/AC-039-07-e2e-verification.md`

- Add a zero-dependency Node CDP E2E script `tests/e2e/geo-routing-and-legal.e2e.ts` (matching `e2e.config.ts` and `tests/e2e/landing.e2e.ts` conventions) verifying:
  - HTTP 200 and visible heading on `/privacy`, `/legal`, and `/aviso-legal`.
  - Simulated `/api/config` with `{ billingEnabled: true, country, calendarUrlDefault, calendarUrlsByCountry: { ES, MX, US } }`:
    - `country=ES`: hero eyebrow includes `en España`, `#booking` has one CTA to `/quiz` and no `"horas manuales"`, `/quiz` shows `ENS`/`NIS2` and pre-selects `ES`, and qualified `/resultado` resolves the configured `ES` Cal.com URL.
    - `country=MX` and `country=US`: hero eyebrow omits `en España` / `in Spain`, `/quiz` omits `ENS`/`NIS2` and pre-selects `MX`/`US`, and qualified `/resultado` resolves the configured `MX`/`US` Cal.com URL.
    - Country not present in `calendarUrlsByCountry` (e.g. `CO` or `FR`): `/resultado` falls back to `calendarUrlDefault` (or `CALENDAR_EMBED_URL` when `calendarUrlDefault` is null).
- Update `tests/e2e/landing.e2e.ts` if any existing assertion references the removed secondary Cal.com button or legacy `#booking` copy.

## Open questions

None — all requirements are concrete and checkable. Note for production ops (outside code scope): configure `CALENDAR_URLS_BY_COUNTRY` (and optionally `CALENDAR_URL_DEFAULT` and `CAL_WEBHOOK_SECRETS`) in Vercel Production Environment Variables and point each partner's Cal.com webhook to `https://<prod-domain>/api/cal-webhook`.
