# 031-admin-login

> Spec pipeline archive. Original source: `specs/031-admin-login/` (deleted by this script).
> Archived: 2026-12-26

## Original ask

# 031 — Admin login + tabbed admin panel

Private admin area for the site owner only.

- Login reachable only at `/login`; not linked anywhere on the public site.
- Credentials come from `.env`. Password is hashed with a salt ("seed") also in `.env`.
- After login: a panel with several tabs, styled with a gradient (degradado).
- Tabs: **Calendario** (week view of bookings fetched server-side from cal.diy), **Reservar** (embedded public cal.diy booking page), **Anuncios Meta** (manual ad notes stored in Neon Postgres with calculated CTR/CPC/CPM/CPL), and **Resumen** (monthly totals).

Decisions taken with the owner (2026-12-25):
- `.env` stores only the hash + salt (no plaintext password). Hash algorithm per
  `docs/SECURITY.md §Password Hashing` (scrypt).
- Durable brute-force lockout via Upstash Redis (fail closed if unconfigured/unreachable).
- Session: HttpOnly, Secure, SameSite=Strict, HMAC-signed cookie, 8 h expiry, logout button.
- Calendar: no admin-UI iframe (cal.diy `/auth/*` sends `X-Frame-Options: DENY`); split into server-proxied **Calendario** week view + **Reservar** `/embed` iframe (`ADMIN_CALENDAR_URL`).
- Code reuse for `cuadra-web`: deferred to a future private package (`@rexiai/admin-kit`) via composition, not inheritance.
- E2E coverage via Playwright / `skills/e2e-testing`.

## Tasks

# 031 — Admin login + tabbed admin panel: tasks

Design: skipped (no UI surface)
> Admin panel is excluded from `design-read` (skill §When to load). Visual criteria
> for the tab gradient are written as checkable criteria in Task 6 instead.

Scenario IDs: `AC-031-NN`, one file per task in `20-acceptance/` (file prefix = task number).

Vercel function budget (current codebase): `api/` already contains 12 `.ts` files outside `api/_lib/`
(including `api/quiz-submit.ts` and `api/quiz-noencaja.ts` from spec 030, plus the helper-only
`api/bookings/config.ts` which has no default handler). To avoid adding 7 separate serverless
functions, route all `/api/admin/*` endpoints through a single catch-all dispatcher
`api/admin/[...route].ts` delegating to pure handler modules under `api/_lib/admin/`.
(All relative imports in `api/**` must use `.js` extensions per `tsconfig.json` `nodenext`.)

Env vars introduced (all server-side, none prefixed `VITE_`):
`ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `ADMIN_PASSWORD_SALT`, `ADMIN_SESSION_SECRET`, `ADMIN_CALENDAR_URL`,
`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `CALDIY_API_URL`, `CALDIY_API_KEY`, `DATABASE_URL`.
(`ADMIN_CALENDAR_URL` = private-panel cal.diy booking link for the admin Reservar embed; separate from
the existing public `VITE_CALENDAR_EMBED_URL` used on `/resultado`.)

## Task 1 — Password hash verification (domain)
- Pure module `src/domain/adminAuth.ts` exports `verifyPassword(candidate, salt, storedHash): Promise<boolean>`.
- Uses scrypt (`node:crypto`, N≥2^15, r=8, p=1, 64-byte key) — memory-hard; MD5/SHA-1/SHA-256 not used anywhere in the module.
- Comparison via `crypto.timingSafeEqual`; never `===` on digests.
- Returns `false` (never throws) for empty candidate, or hash of wrong length.
- `scripts/hash-admin-password.ts` (or `.mjs`) prints `ADMIN_PASSWORD_SALT=` and `ADMIN_PASSWORD_HASH=` lines from a password read on stdin; salt is 16 random bytes, hex.
- `.env.example` documents all ten server-side admin vars listed above with placeholder values only.

## Task 2 — Signed session token (domain)
- `createSession(username, secret, now): string` and `verifySession(token, secret, now): {ok:true, username} | {ok:false}`.
- Token = payload (username, `exp` = now + 8 h) + HMAC-SHA256 signature over the payload with `ADMIN_SESSION_SECRET`.
- Signature compared with `timingSafeEqual`. Tampered, malformed, or expired (`now >= exp`) token → `{ok:false}`.

## Task 3 — `POST /api/admin/login` and `POST /api/admin/logout`
- Extend `ApiResponse` in `api/_lib/httpTypes.ts` with optional `end?(): void` for 204 responses (backward-compatible with existing test stubs).
- Dispatcher `api/admin/[...route].ts` routes `/api/admin/login` → `api/_lib/admin/login.ts` and `/api/admin/logout` → `api/_lib/admin/logout.ts` (unknown subroutes → 404).
- Method guard via `requireMethod(req, res, ['POST'])` and in-memory rate limit via `enforceRateLimit(req, res, 'admin-login')` from `api/_lib/routeGuards.ts`.
- Any of `ADMIN_USERNAME`/`ADMIN_PASSWORD_HASH`/`ADMIN_PASSWORD_SALT`/`ADMIN_SESSION_SECRET` unset → 503 `{error:{code:'ADMIN_NOT_CONFIGURED'}}`, before body parsing (fail closed).
- Wrong username OR wrong password → 401 `{error:{code:'INVALID_CREDENTIALS'}}` — same body for both.
- Success → 204 with `Set-Cookie: admin_session=<token>; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=28800`.
- `Origin` header not matching the site origin allowlist → 403 (CSRF, `docs/SECURITY.md §CSRF`).
- Logout (`POST /api/admin/logout`): POST only, same Origin check; responds 204 with `admin_session` cookie `Max-Age=0`.
- No response or log line contains the password, hash, salt, or token.

## Task 4 — Durable brute-force lockout (Upstash Redis)
- New dependency `@upstash/redis`; ADR `docs/adr/0001-upstash-admin-lockout.md` records it (alternatives: Vercel Firewall rule, TOTP).
- Lockout logic behind a small interface `LoginAttemptStore { recordFailure(key), failures(key), reset(key) }`; Upstash implementation + in-memory test double. Keys expire (TTL 15 min, Redis `EXPIRE`).
- Per-IP: ≥5 failures within 15 min → 429 `{error:{code:'TOO_MANY_ATTEMPTS'}}` and `Retry-After` header, checked BEFORE password verification.
- Global: ≥20 failures within 15 min across all IPs → same 429 for every IP (protects against distributed guessing).
- Successful login resets that IP's counter.
- Upstash env unset or Redis unreachable → 503 `ADMIN_NOT_CONFIGURED` (fail closed, never skip the check).
- The existing in-memory limiter (`enforceRateLimit`) stays as an extra layer, unchanged.

## Task 5 — `GET /api/admin/session` and `GET /api/admin/config`
- Routed via `api/admin/[...route].ts` → `api/_lib/admin/session.ts` and `api/_lib/admin/config.ts`.
- `session`: valid cookie → 200 `{username}`; missing/invalid/expired → 401.
- `config`: requires valid cookie (else 401); returns `{calendarUrl}` from `ADMIN_CALENDAR_URL`; unset → 503 `ADMIN_CALENDAR_NOT_CONFIGURED`.
- `calendarUrl` must be `https:`; any other scheme → 503 same code.
- All admin responses carry `Cache-Control: no-store`.

## Task 6 — `/login` route and admin panel (SPA)
- `src/pages/routing.ts` adds `isLoginPath()` using the existing `normalizedPathname() === '/login'` helper (trailing slash tolerated, defensive `window.location?.pathname` read matching `isQuizPath()`/`isResultadoPath()`); wire into `src/App.tsx` `renderCurrentRoute()` and re-export from `src/App.tsx`.
- In `src/App.tsx`: when `isLoginPath()` is true, do NOT render `<CookieConsentBanner />` and do NOT call `captureAttribution()` (prevents marketing banner overlap and Meta Pixel loading on the private admin route).
- No `<a href="/login">` or reference to `/login` in any public page/component under `src/` (grep-checkable, excluding `src/pages/routing.ts`, `src/App.tsx`, the login page, and `src/__tests__/`).
- `/login` page: on mount calls `/api/admin/session`; 401 → login form (username, password, submit, labelled inputs); 200 → panel.
- Failed login shows one generic message; never says which field was wrong.
- No-index: inject `<meta name="robots" content="noindex">` when on `/login`, and add an `X-Robots-Tag: noindex, nofollow` header rule for `/login` in `vercel.json` (preserving all existing global security headers from spec 027).
- Panel: tablist (`role="tablist"`, tabs `role="tab"` with `aria-selected`, panels `role="tabpanel"`), arrow-key navigation between tabs; tabs defined by an array config so adding a tab = adding one entry.
- Tab styling: active tab background is a `linear-gradient` built only from existing tokens in `src/index.css` (`--color-accent` → `--color-accent-hover`); no raw hex in the new CSS; no inline `style={{}}`.
- Logout button calls `/api/admin/logout` then shows the login form.

## Task 7 — Calendar tabs (cal.diy): own bookings view + booking embed
Decision (owner, 2026-12-25): no admin-UI iframe (cal.diy `/auth/*` is `X-Frame-Options: DENY`). Build options b + c.
- 7a `GET /api/admin/bookings?from=YYYY-MM-DD&to=YYYY-MM-DD` (via `api/admin/[...route].ts` → `api/_lib/admin/bookings.ts`): auth cookie required (401 else); server calls cal.diy API v2 bookings endpoint at `CALDIY_API_URL` with `CALDIY_API_KEY` (key never sent to browser).
  Returns `[{id, title, start, end, attendeeName, attendeeEmail, status}]` sorted by `start`. Range >62 days or `from > to` → 400 `INVALID_RANGE`.
  Key/URL unset → 503 `ADMIN_CALENDAR_NOT_CONFIGURED`. Upstream error/timeout (5 s) → 502 `CALENDAR_UPSTREAM_ERROR`, upstream body never forwarded.
- 7b Tab "Calendario": week view (Mon–Sun, Europe/Madrid) listing bookings per day; prev/next week buttons; empty week shows "Sin reservas esta semana"; 502/503 shows error text.
- 7c Tab "Reservar": iframe of `calendarUrl` (`ADMIN_CALENDAR_URL`, https only) using the cal.diy `/embed` route, `title="Reservar cal.diy"`, sandboxed as before. (Existing `vercel.json` CSP has no `frame-src` directive so this iframe is permitted.)

## Task 8 — Agentic E2E journeys (Playwright, `skills/e2e-testing`)
- Follow existing `e2e.config.ts` / `tests/e2e/` conventions: add `tests/e2e/admin-login.e2e.ts` (zero-dep executable script + Playwright-MCP playbook header; no unapproved npm test runner dependency) targeting `REXI_E2E_ADMIN_URL` (Vercel preview with test env vars).
- Credentials passed via environment variables as opaque secrets, never in journey text.
- Journeys cover AC-031-43..AC-031-46.

## Task 9 — Postgres foundation
- ADR `docs/adr/0002-postgres-admin-data.md` (Neon via Vercel; alternatives Upstash JSON, Supabase).
- Driver `@neondatabase/serverless`; migration file creating `ad_notes` (columns below); parameterized queries only.
- `DATABASE_URL` unset → admin ads endpoints 503 `ADMIN_DB_NOT_CONFIGURED`.

## Task 10 — Ad note domain + metrics
`ad_notes`: id uuid, campaign_name text≤120 req, objective enum(AWARENESS, TRAFFIC, ENGAGEMENT, LEADS, SALES) req, start_date date req, end_date date null (≥ start_date),
audience text≤500, placements text≤200, budget_daily_cents int≥0 null, spend_cents int≥0 req, impressions int≥0, clicks int≥0 (≤ impressions), leads int≥0,
creative text≤500, learnings text≤2000, created_at, updated_at. Currency fixed EUR.
- Pure `computeMetrics(note)` returns CTR = clicks/impressions·100, CPC = spend/clicks, CPM = spend/impressions·1000, CPL = spend/leads; denominator 0 → `null` (UI shows "—").
- Money kept in integer cents; display `Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'})` with 2 decimals; never rounded to whole euros.
- Validation returns field-level errors; invalid → 400 `VALIDATION_ERROR` with `{fields:{name:msg}}`.

## Task 11 — Ads notes API + tab "Anuncios Meta"
- `GET/POST /api/admin/ads`, `PUT/DELETE /api/admin/ads/:id` (routed via `api/admin/[...route].ts` → `api/_lib/admin/ads.ts`); all require cookie (401), POST/PUT/DELETE require same Origin (403); unknown id → 404 `NOT_FOUND`.
- Tab lists notes newest `start_date` first: campaign, dates, spend, CTR, CPC, CPM, CPL. Row opens form; "Nueva nota" creates; delete asks confirmation.
- Empty state: "Aún no hay anuncios. Cuando lances tu primera campaña en Meta Ads Manager, copia aquí sus cifras."
- Example placeholders in form (real-life): campaign "Auditoría IA – Madrid", audience "30–55 años, Madrid +25 km, interés Pequeñas empresas", placements "Facebook + Instagram feed", budget 10,00 €/día, creative "Vídeo 15 s testimonio".

## Task 12 — Monthly summary tab "Resumen"
- Per calendar month (by `start_date`): total spend, impressions, clicks, leads, and month CTR/CPC/CPM/CPL computed from totals (not averaged ratios).
- Month with no notes is omitted; ≥1 note required to render the table, else empty state.
- Future (not this spec): Meta Marketing API import replacing manual entry.

## Open questions
- None blocking.
- **Vercel Hobby 12-function cap**: `api/` currently has 12 `.ts` files outside `api/_lib/` (`api/bookings/config.ts` is a helper with no default export). Adding `api/admin/[...route].ts` makes 13; if the Vercel project is on Hobby, either move `api/bookings/config.ts` into `api/_lib/` (updating its callers in `api/availability.ts` / `api/bookings/*` with no public route change) or confirm Pro plan before deploying.
- cal.diy API v2 exact bookings path/version header confirmed by builder against `calcom/cal.diy` before coding Task 7a.
- Add `frame-ancestors https://<site>` on the cal.diy host (ops, outside this repo).

## Acceptance scenarios

## AC-031-01 — Correct password verifies
## AC-031-02 — Wrong password rejected
## AC-031-03 — Empty candidate rejected without throwing
## AC-031-04 — Malformed stored hash rejected without throwing
## AC-031-05 — Different salt, different hash
## AC-031-06 — Fresh token verifies
## AC-031-07 — Expired at exactly 8 h
## AC-031-08 — Tampered payload rejected
## AC-031-09 — Wrong secret rejected
## AC-031-10 — Garbage input rejected
## AC-031-11 — Valid credentials set session cookie
## AC-031-12 — Wrong password
## AC-031-13 — Wrong username gives identical response
## AC-031-14 — Unconfigured fails closed
## AC-031-15 — Non-POST rejected
## AC-031-16 — Cross-origin rejected
## AC-031-17 — Logout clears cookie
## AC-031-18 — Secrets never echoed
## AC-031-19 — Fifth failure locks the IP
## AC-031-20 — Four failures still allow login
## AC-031-21 — Lock expires
## AC-031-22 — Global lock
## AC-031-23 — Store unavailable fails closed
## AC-031-24 — Session with valid cookie
## AC-031-25 — Session without cookie
## AC-031-26 — Config returns calendar URL
## AC-031-27 — Config requires auth
## AC-031-28 — Config with missing or non-https URL
## AC-031-29 — /login matched, trailing slash tolerated
## AC-031-30 — Unauthenticated shows form
## AC-031-31 — Failed login shows generic error
## AC-031-32 — Authenticated shows panel
## AC-031-33 — Arrow key moves selection
## AC-031-34 — Logout returns to form
## AC-031-35 — Not linked from public site
## AC-031-36 — Bookings proxied without leaking key
## AC-031-37 — Range too large
## AC-031-38 — Upstream failure
## AC-031-39 — Unauthenticated
## AC-031-40 — Week view shows bookings
## AC-031-41 — Empty week
## AC-031-42 — Booking embed
## AC-031-43 — Login hidden from public site
## AC-031-44 — Wrong password
## AC-031-45 — Login, calendar, logout
## AC-031-46 — Session survives reload
## AC-031-47 — Migration creates ad_notes
## AC-031-48 — Parameterized queries only
## AC-031-49 — Metrics from a real-life campaign
## AC-031-50 — Zero leads
## AC-031-51 — Zero impressions
## AC-031-52 — Clicks above impressions rejected
## AC-031-53 — End before start rejected
## AC-031-54 — Missing campaign name rejected
## AC-031-55 — Cents never rounded to euros
## AC-031-56 — Create and list
## AC-031-57 — Update
## AC-031-58 — Delete unknown id
## AC-031-59 — Auth and CSRF
## AC-031-60 — DB unconfigured
## AC-031-61 — Empty state
## AC-031-62 — Delete needs confirmation
## AC-031-63 — Ratios from totals
## AC-031-64 — Months without notes omitted
## AC-031-65 — Empty state

## Verification

# Verification — 031-admin-login

No unaccounted behavior: all added and modified files map directly to Tasks 1–12 in `specs/031-admin-login/10-tasks.md` and scenarios `AC-031-01`..`AC-031-65`.

## Evidence: scenario traceability

command: bash .standards/scripts/check-scenario-traceability.sh --spec 031-admin-login
exit: 0
at: 2026-12-26T08:35:24Z

Scenario IDs found: 65 live, 454 archived

[0;32mPASS[0m AC-031-01 — traced to a test
[0;32mPASS[0m AC-031-02 — traced to a test
[0;32mPASS[0m AC-031-03 — traced to a test
[0;32mPASS[0m AC-031-04 — traced to a test
[0;32mPASS[0m AC-031-05 — traced to a test
[0;32mPASS[0m AC-031-06 — traced to a test
[0;32mPASS[0m AC-031-07 — traced to a test
[0;32mPASS[0m AC-031-08 — traced to a test
[0;32mPASS[0m AC-031-09 — traced to a test
[0;32mPASS[0m AC-031-10 — traced to a test
[0;32mPASS[0m AC-031-11 — traced to a test
[0;32mPASS[0m AC-031-12 — traced to a test
[0;32mPASS[0m AC-031-13 — traced to a test
[0;32mPASS[0m AC-031-14 — traced to a test
[0;32mPASS[0m AC-031-15 — traced to a test
[0;32mPASS[0m AC-031-16 — traced to a test
[0;32mPASS[0m AC-031-17 — traced to a test
[0;32mPASS[0m AC-031-18 — traced to a test
[0;32mPASS[0m AC-031-19 — traced to a test
[0;32mPASS[0m AC-031-20 — traced to a test
[0;32mPASS[0m AC-031-21 — traced to a test
[0;32mPASS[0m AC-031-22 — traced to a test
[0;32mPASS[0m AC-031-23 — traced to a test
[0;32mPASS[0m AC-031-24 — traced to a test
[0;32mPASS[0m AC-031-25 — traced to a test
[0;32mPASS[0m AC-031-26 — traced to a test
[0;32mPASS[0m AC-031-27 — traced to a test
[0;32mPASS[0m AC-031-28 — traced to a test
[0;32mPASS[0m AC-031-29 — traced to a test
[0;32mPASS[0m AC-031-30 — traced to a test
[0;32mPASS[0m AC-031-31 — traced to a test
[0;32mPASS[0m AC-031-32 — traced to a test
[0;32mPASS[0m AC-031-33 — traced to a test
[0;32mPASS[0m AC-031-34 — traced to a test
[0;32mPASS[0m AC-031-35 — traced to a test
[0;32mPASS[0m AC-031-36 — traced to a test
[0;32mPASS[0m AC-031-37 — traced to a test
[0;32mPASS[0m AC-031-38 — traced to a test
[0;32mPASS[0m AC-031-39 — traced to a test
[0;32mPASS[0m AC-031-40 — traced to a test
[0;32mPASS[0m AC-031-41 — traced to a test
[0;32mPASS[0m AC-031-42 — traced to a test
[0;32mPASS[0m AC-031-43 — traced to a test
[0;32mPASS[0m AC-031-44 — traced to a test
[0;32mPASS[0m AC-031-45 — traced to a test
[0;32mPASS[0m AC-031-46 — traced to a test
[0;32mPASS[0m AC-031-47 — traced to a test
[0;32mPASS[0m AC-031-48 — traced to a test
[0;32mPASS[0m AC-031-49 — traced to a test
[0;32mPASS[0m AC-031-50 — traced to a test
[0;32mPASS[0m AC-031-51 — traced to a test
[0;32mPASS[0m AC-031-52 — traced to a test
[0;32mPASS[0m AC-031-53 — traced to a test
[0;32mPASS[0m AC-031-54 — traced to a test
[0;32mPASS[0m AC-031-55 — traced to a test
[0;32mPASS[0m AC-031-56 — traced to a test
[0;32mPASS[0m AC-031-57 — traced to a test
[0;32mPASS[0m AC-031-58 — traced to a test
[0;32mPASS[0m AC-031-59 — traced to a test
[0;32mPASS[0m AC-031-60 — traced to a test
[0;32mPASS[0m AC-031-61 — traced to a test
[0;32mPASS[0m AC-031-62 — traced to a test
[0;32mPASS[0m AC-031-63 — traced to a test
[0;32mPASS[0m AC-031-64 — traced to a test
[0;32mPASS[0m AC-031-65 — traced to a test


[0;32m✔ Scenario traceability check: every scenario traced, every reference resolves.[0m

## Evidence: full test suite

command: npm test
exit: 0
at: 2026-12-26T08:35:04Z

SUMMARY: mode=run exit=0 signal=1 log_lines=571 log=/tmp/pipeline/031-admin-login-builder-full-test-suite.log
Test Files  164 passed (164)
Tests  1153 passed | 1 skipped (1154)
full log: §Raw log: full test suite

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2026-12-26T08:35:27Z


> rexiai-website@0.0.0 lint
> eslint .


/home/dbueno/projects/rexiAI-031/api/_lib/bookingsConfig.ts
   1:1  warning  There should be at least one empty line between import groups  import/order
  13:5  warning  Unexpected console statement                                   no-console

/home/dbueno/projects/rexiAI-031/api/_lib/bookingsValidation.ts
  21:1  warning  There should be at least one empty line between import groups  import/order
  22:1  warning  There should be no empty line within import group              import/order

/home/dbueno/projects/rexiAI-031/api/_lib/recordedBilling/guards.ts
  17:5  warning  Unexpected console statement  no-console

/home/dbueno/projects/rexiAI-031/api/_lib/recordedBilling/session.ts
  106:5  warning  Unexpected console statement  no-console

/home/dbueno/projects/rexiAI-031/api/_lib/webhook/calendarOps.ts
  20:5  warning  Unexpected console statement  no-console
  73:5  warning  Unexpected console statement  no-console

/home/dbueno/projects/rexiAI-031/api/_lib/webhook/emails.ts
  50:5  warning  Unexpected console statement  no-console

/home/dbueno/projects/rexiAI-031/api/_lib/webhook/freeHour.ts
  15:5  warning  Unexpected console statement  no-console

/home/dbueno/projects/rexiAI-031/api/_lib/webhook/signature.ts
  58:5  warning  Unexpected console statement  no-console

/home/dbueno/projects/rexiAI-031/api/availability.ts
  75:5  warning  Unexpected console statement  no-console

/home/dbueno/projects/rexiAI-031/api/bookings/checkout.ts
  13:5  warning  Unexpected console statement  no-console
  75:5  warning  Unexpected console statement  no-console

/home/dbueno/projects/rexiAI-031/api/stripe-webhook.ts
  43:5  warning  Unexpected console statement  no-console

/home/dbueno/projects/rexiAI-031/src/__tests__/AC-027-api-security.test.ts
  51:1  warning  `../../api/_lib/bookingsConfig` import should occur before import of `../../api/availability`  import/order

/home/dbueno/projects/rexiAI-031/src/__tests__/AC-031-03-login-logout.test.ts
  3:1  warning  `../../api/admin/[...route]` import should occur after import of `../../api/_lib/admin/logout`  import/order

/home/dbueno/projects/rexiAI-031/src/__tests__/AC-031-05-session-config.test.ts
  3:1  warning  `../../api/admin/[...route]` import should occur after import of `../../api/_lib/admin/session`  import/order

/home/dbueno/projects/rexiAI-031/src/__tests__/AC-031-10-ad-metrics.test.ts
  8:1  warning  `../domain/adminSession` import should occur before import of `../domain/adNoteValidation`  import/order

/home/dbueno/projects/rexiAI-031/src/__tests__/mutation-checkout-availability-characterization.test.tsx
  28:1  warning  `../../api/_lib/bookingsConfig` import should occur before import of `../../api/availability`  import/order

/home/dbueno/projects/rexiAI-031/src/components/admin/AdNoteForm.tsx
  11:1  warning  `./adFieldConfigs` import should occur before import of `./AdFieldGroup`  import/order

/home/dbueno/projects/rexiAI-031/src/components/admin/adminApi.ts
  2:1  warning  `../../domain/adminWeek` type import should occur before type import of `../../domain/adTypes`  import/order

/home/dbueno/projects/rexiAI-031/src/components/booking/BookingLayout.tsx
  15:1  warning  There should be no empty line within import group  import/order

/home/dbueno/projects/rexiAI-031/src/pages/Login.tsx
  5:1  warning  `../components/admin/adminApi` import should occur before import of `../components/admin/AdminTabs`  import/order

/home/dbueno/projects/rexiAI-031/tests/e2e/funnel-consent-boundary.e2e.ts
  30:5  warning  Unexpected console statement  no-console
  34:3  warning  Unexpected console statement  no-console
  63:5  warning  Unexpected console statement  no-console
  92:3  warning  Unexpected console statement  no-console

/home/dbueno/projects/rexiAI-031/tests/e2e/home-timer-scan.e2e.ts
  35:5  warning  Unexpected console statement  no-console
  39:3  warning  Unexpected console statement  no-console
  90:3  warning  Unexpected console statement  no-console

/home/dbueno/projects/rexiAI-031/tests/e2e/landing.e2e.ts
   27:3  warning  Unexpected console statement  no-console
   32:5  warning  Unexpected console statement  no-console
  381:5  warning  Unexpected console statement  no-console
  398:3  warning  Unexpected console statement  no-console

/home/dbueno/projects/rexiAI-031/tests/e2e/switch-refusal.e2e.ts
  30:5  warning  Unexpected console statement  no-console
  34:3  warning  Unexpected console statement  no-console
  81:3  warning  Unexpected console statement  no-console

✖ 38 problems (0 errors, 38 warnings)
  0 errors and 11 warnings potentially fixable with the `--fix` option.


## Evidence: design-principles gate

command: bash .standards/scripts/check-code-principles.sh -BaseRef main
exit: 0
at: 2026-12-26T08:35:47Z

Checking design principles in: . (tier: production)


--- DRY ---
[1;33mWARN[0m Possible duplication (3x identical 4-line block, first at ./api/_lib/bookingsValidation.ts:166): name: string /date: string /startTime: string /email: string
[1;33mWARN[0m Possible duplication (3x identical 4-line block, first at ./src/domain/adSummary.ts:14): impressions: number /clicks: number /leads: number /spend_cents: number

--- YAGNI ---
[1;33mWARN[0m YAGNI: interface LoginAttemptStore has exactly one implementation (premature abstraction) — ./api/_lib/admin/attemptStore.ts:14
[0;32mPASS[0m YAGNI (python): no premature abstractions detected

--- SOLID ---
[1;33mWARN[0m SRP: pre-existing god file did not grow (node) — ./api/_lib/bookingsValidation.ts: 238 lines, 6 methods (split when next touched)
[0;32mPASS[0m SOLID-SRP (python): no oversized files
[0;32mPASS[0m SOLID-OCP (node): no large type-dispatch chains
[0;32mPASS[0m SOLID-OCP (python): no large type-dispatch chains
[0;32mPASS[0m SOLID-LSP (python): no heavy isinstance dispatch
[0;32mPASS[0m SOLID-ISP (node): no fat interfaces
[0;32mPASS[0m SOLID-ISP (python): no fat interfaces
[0;32mPASS[0m SOLID-DIP (java): no domain→infrastructure imports
[0;32mPASS[0m SOLID-DIP (go): no domain→infrastructure imports
[0;32mPASS[0m SOLID-DIP (node): no domain→infrastructure imports
[0;32mPASS[0m SOLID-DIP (python): no domain→infrastructure imports
[0;32mPASS[0m SOLID-DIP (rust): no domain→infrastructure imports

--- Component-per-file ---
[0;32mPASS[0m Component-per-file: no violations

--- Property tests ---
[0;32mPASS[0m Property tests (node): fast-check in use
[1;33mWARN[0m Property tests (python): no hypothesis property tests found (required at production tier) — WARN only during the ADR 0006 D6 warn phase

--- Comments ---

--- Naming ---
[1;33mWARN[0m Naming: single-character identifier (b) (./api/_lib/bookingsValidation.ts:174)

--- Null discipline ---
[1;33mWARN[0m Null-discipline: return null (./src/pages/routing.ts:42)
[1;33mWARN[0m Null-discipline: return null (./src/pages/routing.ts:46)
[1;33mWARN[0m Null-discipline: return null (./src/domain/adMetrics.ts:14)
[1;33mWARN[0m Null-discipline: return null (./src/domain/adminSession.ts:26)
[1;33mWARN[0m Null-discipline: return null (./src/domain/adminSession.ts:30)
[1;33mWARN[0m Null-discipline: return null (./src/domain/adminSession.ts:34)
[1;33mWARN[0m Null-discipline: null argument (./src/components/admin/AdsTab.tsx:31)
[1;33mWARN[0m Null-discipline: null argument (./src/components/admin/LoginForm.tsx:38)
[1;33mWARN[0m Null-discipline: null argument (./src/components/admin/LoginForm.tsx:43)
[1;33mWARN[0m Null-discipline: return null (./src/components/admin/ReservarTab.tsx:12)
[1;33mWARN[0m Null-discipline: return null (./src/components/admin/ReservarTab.tsx:18)
[1;33mWARN[0m Null-discipline: null argument (./src/components/admin/useAdsCrud.ts:28)
[1;33mWARN[0m Null-discipline: null argument (./src/components/admin/useAdsCrud.ts:29)
[1;33mWARN[0m Null-discipline: null argument (./src/components/admin/useAdsCrud.ts:31)
[1;33mWARN[0m Null-discipline: null argument (./src/components/admin/useAdsCrud.ts:37)
[1;33mWARN[0m Null-discipline: null argument (./src/components/admin/useAdsCrud.ts:45)
[1;33mWARN[0m Null-discipline: null argument (./src/components/admin/useAdsCrud.ts:53)
[1;33mWARN[0m Null-discipline: null argument (./src/components/admin/useAdsCrud.ts:62)
[1;33mWARN[0m Null-discipline: return null (./src/components/admin/useAdminAds.ts:19)
[1;33mWARN[0m Null-discipline: null argument (./src/components/admin/useAdminAds.ts:25)
[1;33mWARN[0m Null-discipline: null argument (./src/components/admin/useAdminAds.ts:39)
[1;33mWARN[0m Null-discipline: null argument (./src/components/admin/CalendarTab.tsx:25)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/bookingsConfig.ts:17)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/bookingsRange.ts:23)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/bookingsRange.ts:27)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/bookingsRange.ts:36)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/bookingsRange.ts:40)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/bookingsRange.ts:53)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/env.ts:4)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/env.ts:23)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/env.ts:24)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/env.ts:25)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/env.ts:26)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/attemptStore.ts:58)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/attemptStore.ts:62)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/cookie.ts:25)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/cookie.ts:33)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/caldiyClient.ts:69)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/caldiyClient.ts:73)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/caldiyClient.ts:89)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/caldiyClient.ts:137)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/caldiyClient.ts:141)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/caldiyClient.ts:146)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/sessionAuth.ts:16)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/sessionAuth.ts:20)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/sessionAuth.ts:35)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/bookings.ts:20)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/origin.ts:7)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/adsStore.ts:50)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/adsStore.ts:63)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/loginLockout.ts:41)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/loginLockout.ts:58)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/adsRowMapper.ts:35)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/adsRowMapper.ts:47)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/calendarConfig.ts:7)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/admin/calendarConfig.ts:13)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/bookingsValidation.ts:88)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/bookingsValidation.ts:93)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/bookingsValidation.ts:99)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/bookingsValidation.ts:217)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/bookingsValidation.ts:219)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/bookingsValidation.ts:235)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/bookingsValidation.ts:236)

---------------------------------------------
[0;32m✔ Design-principles check: 0 FAIL(s), 69 WARN(s).[0m
  WARNs are review hints — verify each before merging.

## Evidence: scenario-to-behavior spot check

command: npx vitest run src/__tests__/AC-031-06-login-panel.test.ts src/__tests__/AC-031-07-calendar-ui.test.ts src/__tests__/AC-031-08-e2e-journey.test.ts src/__tests__/AC-031-11-ads-ui.test.ts src/__tests__/AC-031-12-summary-ui.test.ts
exit: 0
at: 2026-12-26T08:36:14Z

Spot-checked scenarios AC-031-29..35 (/login route, CookieConsentBanner & captureAttribution suppression, noindex meta + X-Robots-Tag, generic error, tablist + ArrowRight, logout, no public /login links), AC-031-40..42 (Mon-Sun Europe/Madrid week view, empty state, 502 error, /embed sandboxed iframe), AC-031-43..46 (zero-dep E2E journey + Playwright-MCP playbook), AC-031-61..62 (Meta Ads empty state, real-life placeholders, delete cancel), AC-031-63..65 (monthly ratios from totals, omitted empty months, empty state without table). All passed.

## Raw log: full test suite

command: npm test
exit: 0
at: 2026-12-26T08:35:04Z


> rexiai-website@0.0.0 test
> vitest run --exclude '.standards/**'


 RUN  v5.1.2 /home/dbueno/projects/rexiAI-031

stderr | src/__tests__/AC-001-i18n.test.tsx > AC-001 > AC-001-01: Default language is Spanish for a first-time visitor
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-028-remove-technical-remediation.test.ts (8 tests) 2931ms
   ✓ AC-028 remove technical remediation example (8)
     ✓ AC-028-05: ES landing renders two example rows in order 2113ms
     ✓ AC-028-08: remaining rows keep labels and decorative arrow 316ms
 ✓ src/__tests__/AC-026-customer-centric-responsive-landing.test.ts (15 tests) 2329ms
   ✓ AC-026 customer-centric responsive landing (15)
     ✓ AC-026-02: credentials remain as supporting proof after the CTAs 1552ms
     ✓ AC-026-03: hero keeps two CTAs with clear primary emphasis 335ms
 ✓ src/__tests__/landing-020-units.test.ts (5 tests) 3232ms
   ✓ landing 020 units (5)
     ✓ the hero exposes exactly two actions and one h1 2038ms
     ✓ each before→after example carries accessible labels and a hidden arrow 540ms
     ✓ the pricing figures are single, unsplit elements 383ms
 ✓ src/__tests__/AC-001-i18n.test.tsx (5 tests) 1349ms
   ✓ AC-001 (5)
     ✓ AC-001-01: Default language is Spanish for a first-time visitor 585ms
     ✓ AC-001-04: Language choice persists across reload 344ms
 ✓ src/__tests__/AC-031-06-login-panel.test.ts (7 tests) 1341ms
   ✓ AC-031 Task 6 — /login route and tabbed admin panel (7)
     ✓ AC-031-31: failed login shows one generic error that names neither field 614ms
 ✓ src/__tests__/AC-020-about.test.ts (3 tests) 2579ms
   ✓ AC-020 about (3)
     ✓ AC-020-16: About states Spain remote/on-site delivery and no Miami 1749ms
     ✓ AC-020-17: the bio is filled from verified B2B engineering facts only 600ms
 ✓ src/__tests__/AC-019-proof.test.ts (4 tests) 3002ms
   ✓ AC-019 proof (4)
     ✓ AC-019-11: the verifiable authority pillars render in English without hype or logos 1462ms
     ✓ AC-019-11: the verifiable authority pillars render in Spanish 804ms
     ✓ AC-019-12: the 3 authority pillars render in order with verifiable B2B facts 361ms
     ✓ AC-019-12: the Spanish pillars mirror the English pillar structure 363ms
 ✓ src/__tests__/AC-020-services.test.ts (3 tests) 3663ms
   ✓ AC-020 services (3)
     ✓ AC-020-07: exactly two integrated B2B capability cards 2620ms
     ✓ AC-020-08: two B2B before→after examples, not invented client cases 460ms
     ✓ AC-020-09: no legacy SMB trades or English-teaching brand in the section 579ms
 ✓ src/__tests__/AC-019-locale-default.test.ts (5 tests) 4382ms
   ✓ AC-019 default locale (5)
     ✓ AC-019-01: a first-time visitor gets Spanish 2977ms
     ✓ AC-019-03: toggling updates lang, the URL, the title and persists the choice 625ms
 ✓ src/__tests__/landing-units.test.ts (6 tests) 4957ms
   ✓ landing units (6)
     ✓ falls back to Spanish when localStorage cannot be read at all 1895ms
     ✓ free mode renders no duration selector and still posts hours: 1 317ms
     ✓ free mode booking request keeps the hours field 1800ms
     ✓ the contact section carries the B2B corporate email copy in both locales 351ms
 ✓ src/__tests__/AC-023-mutation-kill.test.ts (6 tests) 746ms
   ✓ AC-023-03 legal notice page (2)
     ✓ AC-023-03-05 title set, restored on unmount, mailto and sections rendered 557ms
 ✓ src/__tests__/AC-019-booking-money-story.test.ts (4 tests) 1766ms
   ✓ AC-019 booking money story (4)
     ✓ AC-019-15: free mode tells the B2B diagnostic story and shows no price machinery 1092ms
stderr | src/__tests__/AC-003-inflight-copy.test.ts > AC-003 billing-aware in-flight copy > AC-003-28: billing disabled (es): in-flight label is the neutral dictionary copy
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/__tests__/AC-003-inflight-copy.test.ts > AC-003 billing-aware in-flight copy > AC-003-28: billing disabled (es): in-flight label is the neutral dictionary copy
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/__tests__/AC-008-customer-name-form.test.tsx > AC-008 capture the customer name > AC-008-03: a filled name is included in the POST body
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-008-customer-name-form.test.tsx (4 tests) 2612ms
   ✓ AC-008 capture the customer name (4)
     ✓ AC-008-01: empty name blocks submit 1118ms
     ✓ AC-008-02: whitespace-only name blocks submit 577ms
     ✓ AC-008-03: a filled name is included in the POST body 463ms
     ✓ AC-008-20: a name longer than 200 characters is rejected client-side 438ms
stderr | src/__tests__/AC-003-inflight-copy.test.ts > AC-003 billing-aware in-flight copy > AC-003-29: billing enabled: in-flight label stays the Stripe copy (es + en)
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/__tests__/AC-003-inflight-copy.test.ts > AC-003 billing-aware in-flight copy > AC-003-29: billing enabled: in-flight label stays the Stripe copy (es + en)
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/__tests__/AC-003-inflight-copy.test.ts > AC-003 billing-aware in-flight copy > AC-003-30: billing disabled (en): in-flight label is the en neutral copy
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/__tests__/AC-003-inflight-copy.test.ts > AC-003 billing-aware in-flight copy > AC-003-30: billing disabled (en): in-flight label is the en neutral copy
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-003-inflight-copy.test.ts (4 tests) 3022ms
   ✓ AC-003 billing-aware in-flight copy (4)
     ✓ AC-003-28: billing disabled (es): in-flight label is the neutral dictionary copy 1161ms
     ✓ AC-003-29: billing enabled: in-flight label stays the Stripe copy (es + en) 1215ms
     ✓ AC-003-31: the billing-aware copy adds no network request (single /api/config fetch) 351ms
 ✓ src/__tests__/AC-002-frontend-confirmation.render.test.tsx (4 tests) 2916ms
   ✓ AC-002-17: confirmation panel replaces the form (es) (2)
     ✓ AC-002-17: panel renders inline instead of the form with dictionary copy 1311ms
     ✓ AC-002-17: panel copy is dictionary-only — no internal-state words leak 462ms
   ✓ AC-002-17: confirmation panel replaces the form (en) (2)
     ✓ AC-002-17: panel renders inline instead of the form with dictionary copy 672ms
     ✓ AC-002-17: panel copy is dictionary-only — no internal-state words leak 443ms
 ✓ src/__tests__/AC-031-04-lockout.test.ts (7 tests) 1582ms
   ✓ AC-031 Task 4 — durable brute-force lockout (7)
     ✓ AC-031-19: fifth failure locks the IP and the next correct login gets 429 383ms
     ✓ AC-031-21: a lock whose key TTL elapsed allows login again 333ms
     ✓ records both the per-IP and global key on a failed login 553ms
 ✓ src/__tests__/AC-024-pricing-proof.test.ts (6 tests) 4083ms
   ✓ AC-024-05 & AC-024-06: Pricing and Proof B2B rebrand (6)
     ✓ AC-024-14: Pricing renders 2 closed-scope B2B cards with euro figures in both locales 1625ms
     ✓ AC-024-15: Pricing renders explicit disqualifier callout beneath both engagement formats 773ms
     ✓ AC-024-16: Pricing eliminates all public currency figures, legacy freelancer anchors, and USD 320ms
     ✓ AC-024-17: Proof renders 3 verifiable B2B engineering & compliance pillars 405ms
     ✓ AC-024-18: Proof eliminates tax-advisor showcase and apology intro 670ms
 ✓ src/__tests__/AC-024-about-booking-faq.test.ts (6 tests) 2491ms
   ✓ AC-024-07 & AC-024-08: About, Contact, BookingSection, and FAQ B2B rebrand (6)
     ✓ AC-024-20: About renders Daniel Bueno sober senior B2B profile 1084ms
     ✓ AC-024-21: Contact renders B2B corporate email fallback CTA 452ms
 ✓ src/__tests__/AC-007-reschedule-page.test.ts (24 tests) 3827ms
   ✓ AC-007 reschedule page (24)
     ✓ AC-007-39: A valid token renders the current slot and the available-slot picker 795ms
     ✓ AC-007-44: A wrong, expired, or rotated token renders one invalid state with a mailto exit 572ms
     ✓ AC-007-45: ?lang= selects Spanish or English; absent or unrecognised falls back to Spanish 546ms
 ✓ src/__tests__/AC-031-03-login-logout.test.ts (9 tests) 2440ms
   ✓ AC-031 Task 3 — login / logout endpoints (9)
     ✓ AC-031-11: valid credentials set the session cookie 335ms
     ✓ AC-031-12: wrong password is 401 INVALID_CREDENTIALS with no cookie 340ms
     ✓ AC-031-13: wrong username produces the identical body 958ms
     ✓ AC-031-18: secrets never echoed in success or failure bodies 795ms
 ✓ src/__tests__/AC-019-free-banner-removed.test.ts (5 tests) 1999ms
   ✓ AC-019 free banner removal (5)
     ✓ AC-019-07: free mode renders no banner and nothing saying FREE 1005ms
     ✓ AC-019-07: paid mode renders no banner and nothing saying FREE either 354ms
     ✓ AC-019-08: nothing on the free-mode page is struck through 355ms
 ✓ src/__tests__/AC-020-hero.test.ts (6 tests) 2482ms
   ✓ AC-020 hero (6)
     ✓ AC-020-01: the eyebrow is exact in both locales 1038ms
     ✓ AC-020-02: the headline is exact in both locales 438ms
 ✓ src/__tests__/AC-022-06-complexity-gate.test.ts (5 tests) 12884ms
   ✓ AC-022-06-05: .mjs files are held to complexity 6 (3)
     ✓ AC-022-06-05: npx eslint scripts tests exits 0 with no complexity errors 11670ms
   ✓ AC-022-06-09: the complexity gate is live for .mjs (2)
     ✓ AC-022-06-09: a complexity-7 probe linted with the repo config yields one complexity error 932ms
 ✓ src/__tests__/AC-006-availability-api.test.ts (7 tests) 327ms
 ✓ src/__tests__/AC-005-expose-funnel.test.ts (8 tests) 3196ms
   ✓ AC-005 expose-funnel.sh (8)
     ✓ AC-005-22: pre-checks refuse before any configuration; healthy status reports the node name 350ms
     ✓ AC-005-23: consent-pending detected and explained — distinct exit, URL surfaced, no retry loop 480ms
     ✓ AC-005-24: funnel target — public HTTPS 443 proxies to local Jitsi web http://127.0.0.1:8000 519ms
     ✓ AC-005-25: media-transport check prints the hard-limitation banner loudly, then continues 789ms
     ✓ AC-005-26: PUBLIC_URL change is emitted, never applied 373ms
     ✓ unit: backend probe runs before configuration; refusal message names the failed pre-check 382ms
stderr | src/__tests__/AC-002-landing-content.test.tsx > AC-002 > AC-002-03: Contact CTA is a mailto link
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-002-landing-content.test.tsx (4 tests) 1889ms
   ✓ AC-002 (4)
     ✓ AC-002-01: Hero displays localized catchphrase 933ms
     ✓ AC-002-02: Services section lists the two B2B capabilities and two examples 522ms
 ✓ src/__tests__/AC-003-confirmation-panel.test.ts (3 tests) 1629ms
   ✓ AC-003 confirmation panel (no join link) (3)
     ✓ AC-003-32: panel shows facts and note, never the join link (es) 1044ms
     ✓ AC-003-33: panel is dictionary-only and join-link-free in en 547ms
 ✓ src/__tests__/AC-020-proof.test.ts (2 tests) 1787ms
   ✓ AC-020 proof (2)
     ✓ AC-020-10: engineering-standards and tax-advisor repos removed 1285ms
     ✓ AC-020-11: 3 verifiable authority pillars, no invented proof or fake logos 498ms
 ✓ src/__tests__/AC-019-page-assembly.test.ts (4 tests) 2512ms
   ✓ AC-019 page assembly (4)
     ✓ AC-019-24: the blocks render in the specified order 1297ms
     ✓ AC-019-24: the nav keeps three anchors, the brand and the switcher 425ms
     ✓ AC-019-24: the footer keeps the brand, the year, the rights line and /privacy 331ms
     ✓ AC-019-24: nothing renders above the hero except the skip link and nav 438ms
 ✓ src/__tests__/AC-030-03-quiz-ui.test.ts (5 tests) 2733ms
   ✓ AC-030 Task 3 — Quiz UI (/quiz) & n8n webhook submission (5)
     ✓ AC-030-12: InitiateCheckout fires once only when marketing consent is accepted, and never without consent 539ms
     ✓ AC-030-14: phone field is required when qualified and optional when not qualified (<20 empleados) 1028ms
     ✓ AC-030-15: completing quiz saves diag_result, posts full JSON webhook payload, and navigates to /resultado 635ms
     ✓ AC-030-16: empty or failing webhook URL does not block saving diag_result or navigating to /resultado 408ms
 ✓ src/__tests__/AC-022-landing-copy.test.ts (19 tests) 3311ms
   ✓ AC-022 landing copy (19)
     ✓ AC-022-01-01: label and text are separate boxes in each cell 1174ms
     ✓ AC-022-01-04: EN labels and the arrow are preserved 349ms
     ✓ AC-022-02-01: ES pricing figures use euros with NBSP 345ms
 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts (11 tests) 1910ms
   ✓ AC-025: Remove fixed delivery durations and unify 48h proposal turnaround (11)
     ✓ AC-025-09: Rendered ES and EN landing pages display closed-scope operating mode labels and omit all fixed delivery durations 1617ms
 ✓ src/__tests__/AC-019-hero.test.ts (4 tests) 2262ms
   ✓ AC-019 hero (4)
     ✓ AC-019-04: the hero states the B2B offer in both locales 1353ms
     ✓ AC-019-05: both CTAs carry their labels and targets 353ms
     ✓ AC-019-05: the Spanish CTAs mirror the English ones 327ms
stderr | src/__tests__/AC-011-booking-ui.test.tsx > AC-011 > AC-011-06: Missing required fields block submission
An update to BookingWidget inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-011-booking-ui.test.tsx (6 tests) 2398ms
   ✓ AC-011 (6)
     ✓ AC-011-01: Selecting a date loads available slots 398ms
     ✓ AC-011-02: Duration control offers whole hours 1 to 4 only 568ms
     ✓ AC-011-03: Localized pricing rules are displayed 377ms
     ✓ AC-011-04: Valid submit posts to the API and redirects to Stripe 511ms
     ✓ AC-011-05: Invalid email blocks submission without a request 344ms
 ✓ src/__tests__/AC-020-faq.test.ts (2 tests) 1549ms
   ✓ AC-020 FAQ (2)
     ✓ AC-020-19: exactly five B2B Q/A pairs in both locales 1085ms
     ✓ AC-020-19: no invented SLA, price, or metric in any answer 452ms
 ✓ src/__tests__/AC-006-recording-output.test.ts (6 tests) 1772ms
   ✓ AC-006 recording output (6)
     ✓ AC-006-19: a real muxed .mp4 really carries an audio stream (real ffmpeg/ffprobe) 1609ms
 ✓ src/__tests__/AC-019-services.test.ts (5 tests) 2758ms
   ✓ AC-019 services (5)
     ✓ AC-019-09: the section carries two integrated B2B capabilities plus two Before/After cases 1510ms
     ✓ AC-019-09: the Spanish section carries the translated capabilities and examples 319ms
     ✓ AC-019-10: both capabilities and both examples render at 375, 768 and 1440 701ms
 ✓ src/__tests__/AC-030-04-result-page.test.ts (5 tests) 2288ms
   ✓ AC-030 Task 4 — Result page (/resultado): Cal.com embed, VSL & no-encaja branch (5)
     ✓ AC-030-18: qualified result renders 576 hours, 72 workdays, 4 categories, Cal.com iframe, promise copy, and fires VeCalendario once when consented 860ms
     ✓ AC-030-19: VSL block renders only when VITE_VSL_EMBED_URL is configured as https: 346ms
     ✓ AC-030-21: non-qualified follow-up form posts to webhook when set and shows confirmation cleanly when unset 838ms
 ✓ src/__tests__/AC-027-ux-implementation.test.ts (7 tests) 1751ms
   ✓ AC-027-22 recommendations implemented in the UI (2)
     ✓ R1: featured pricing card carries the recommended label in both locales 1216ms
 ✓ src/__tests__/AC-031-01-password-hash.test.ts (7 tests) 2015ms
   ✓ AC-031 Task 1 — password hash verification (7)
     ✓ AC-031-01: correct password verifies 376ms
     ✓ AC-031-02: wrong password rejected 479ms
     ✓ AC-031-05: different salt, different hash on repeated runs 540ms
     ✓ hash script prints nothing but the two env lines 591ms
stderr | src/__tests__/privacy-page.test.tsx > privacy page > links to the policy from the landing footer
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/privacy-page.test.tsx (9 tests) 2399ms
   ✓ privacy page (9)
     ✓ renders at /privacy instead of the landing page 772ms
     ✓ serves Spanish by default and switches to English 575ms
     ✓ links to the policy from the landing footer 529ms
stderr | src/__tests__/AC-023-legal-notice.test.ts > footer > AC-023-04-01 landing footer
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-023-legal-notice.test.ts (12 tests) 2446ms
   ✓ route (4)
     ✓ AC-023-02-01 /legal renders the legal notice 705ms
   ✓ content (5)
     ✓ AC-023-03-03 language switch 383ms
 ✓ src/__tests__/AC-019-locale-parity.test.ts (6 tests) 1510ms
   ✓ AC-019 locale parity (6)
     ✓ AC-019-22: the Spanish page says what the English page now says 1338ms
 ✓ src/__tests__/AC-020-pricing.test.ts (2 tests) 2274ms
   ✓ AC-020 pricing (2)
     ✓ AC-020-14: public pricing shows closed-scope B2B engagement formats with zero public prices in EN and ES 1647ms
     ✓ AC-020-15: no hourly/EUR/USD text and no milestone line 614ms
 ✓ src/__tests__/AC-024-hero-services.test.ts (6 tests) 2870ms
   ✓ AC-024-03 & AC-024-04: Hero and Services B2B rebrand (6)
     ✓ AC-024-08: Spanish Hero renders B2B DLP & Secure Automation positioning 883ms
     ✓ AC-024-09: Hero renders exactly two CTAs (#booking primary and #services secondary) with zero WhatsApp 599ms
     ✓ AC-024-10: English Hero maintains full B2B positioning parity 303ms
     ✓ AC-024-11: Services renders 2 integrated B2B capability blocks instead of a single SMB offer 431ms
     ✓ AC-024-13: Before/After cells preserve accessible grid/flex separation and aria-hidden arrows 395ms
 ✓ src/__tests__/AC-019-contact-email.test.ts (5 tests) 1322ms
   ✓ AC-019 contact email (5)
     ✓ AC-019-18: every rendered mailto points at the new address 1028ms
 ✓ src/__tests__/AC-006-recording-bot-cli.test.ts (5 tests) 738ms
   ✓ unit: recording-bot CLI (5)
     ✓ the real entry with no arguments prints usage and exits 2 360ms
     ✓ documents every mode in the usage text 320ms
 ✓ src/__tests__/AC-020-nav.test.ts (1 test) 1544ms
   ✓ AC-020 nav (1)
     ✓ AC-020-20: the nav label changes, the target stays 1539ms
 ✓ src/__tests__/AC-019-about.test.ts (6 tests) 1270ms
   ✓ AC-019 about (6)
     ✓ AC-019-13: the landing page mounts the about block with its own dictionary 971ms
stderr | src/__tests__/brand-home-link.test.tsx > nav brand home link > renders the RexiAI brand as a link to the home page
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

stderr | src/__tests__/AC-018-billing-guards.test.ts > AC-018 > AC-018-04: A Graph duration mismatch is advisory: charge succeeds with a warning field
[recorded-billing] duration mismatch: submitted=90 observed=40

stderr | src/__tests__/AC-018-billing-guards.test.ts > AC-018 > AC-018-06: A client email failure does not fail the webhook: operator effects stand and Stripe gets 200
[stripe-webhook] client confirmation email failed: Resend sandbox rejected recipient

 ✓ src/__tests__/brand-home-link.test.tsx (2 tests) 1262ms
   ✓ nav brand home link (2)
     ✓ renders the RexiAI brand as a link to the home page 975ms
 ✓ src/__tests__/AC-018-billing-guards.test.ts (8 tests) 496ms
 ✓ src/__tests__/AC-022-06-billing-chain.test.ts (13 tests) 657ms
   ✓ AC-022-06-04: findRecordingForRoom branches are pinned (9)
     ✓ AC-022-06-04: a missing recordings directory finds nothing 467ms
stderr | src/__tests__/AC-030-05-routing-ctas.test.ts > AC-030 Task 5 — SPA routing, landing CTAs & BookingWidget retirement > AC-030-24: landing Hero, NavLinks, and Pricing CTAs point to /quiz instead of #booking
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-030-05-routing-ctas.test.ts (4 tests) 867ms
   ✓ AC-030 Task 5 — SPA routing, landing CTAs & BookingWidget retirement (4)
     ✓ AC-030-23: App renders Quiz on /quiz and Resultado on /resultado when diag_result exists 533ms
 ✓ src/__tests__/AC-006-join-page.test.ts (8 tests) 896ms
   ✓ AC-006 join interstitial (8)
     ✓ AC-006-35: absent, empty or unrecognised lang renders Spanish and never English 321ms
 ✓ src/__tests__/AC-008-api-name-validation.test.ts (4 tests) 141ms
 ✓ src/__tests__/AC-005-prod-switch.test.ts (8 tests) 873ms
   ✓ AC-005 switch-meeting-base-url.sh (8)
     ✓ AC-005-36: reachability gate failure — refuse, zero vercel invocations 339ms
 ✓ src/__tests__/AC-002-direct-booking.test.ts (13 tests) 409ms
 ✓ src/__tests__/config-loading.test.tsx (1 test) 754ms
   ✓ booking config loading (1)
     ✓ shows no money story or duration selector until /api/config settles 660ms
 ✓ src/__tests__/AC-012-result-views.test.tsx (2 tests) 589ms
   ✓ AC-012 (2)
     ✓ AC-012-02: Cancel view shows localized cancellation with a way back 315ms
 ✓ src/__tests__/AC-006-notice-locale.test.ts (11 tests) 474ms
warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
pre-commit: no repo-local hook and no convention entrypoint found — skipping (nothing enforced here)
 ✓ src/__tests__/AC-021-stryker-mutation.test.ts (19 tests) 393ms
 ✓ src/__tests__/AC-005-path-b-helper.test.ts (6 tests) 511ms
 ✓ src/__tests__/AC-019-document-head.test.ts (3 tests) 244ms
 ✓ src/__tests__/AC-022-06-dev-api-server.test.ts (8 tests) 348ms
 ✓ src/__tests__/AC-023-render-structure.test.ts (3 tests) 475ms
   ✓ AC-023-03 privacy rendering (1)
     ✓ AC-023-03-10 renders every section with its paragraphs, list and table 387ms
 ✓ src/__tests__/AC-022-06-run-watch.test.ts (9 tests) 566ms
 ✓ src/__tests__/AC-007-reschedule-link.test.ts (9 tests) 405ms
 ✓ src/__tests__/AC-031-05-session-config.test.ts (6 tests) 48ms
 ✓ src/__tests__/AC-024-metadata-locale.test.ts (4 tests) 378ms
 ✓ src/__tests__/mutation-checkout-availability-characterization.test.tsx (30 tests) 414ms
 ✓ src/__tests__/PROP-admin-session.test.ts (4 tests) 301ms
 ✓ src/__tests__/AC-007-reschedule-api.test.ts (20 tests) 557ms
 ✓ src/__tests__/AC-007-reschedule-emails.test.ts (12 tests) 495ms
 ✓ src/__tests__/AC-003-availability-config.test.ts (9 tests) 165ms
 ✓ src/__tests__/AC-027-ci-supply-chain.test.ts (4 tests) 214ms
 ✓ src/__tests__/AC-004-processor-rewiring.test.ts (17 tests) 830ms
   ✓ AC-004 processor rewiring (17)
     ✓ AC-004-46: the real entry with no arguments prints usage and exits 2 532ms
 ✓ src/__tests__/AC-004-transcription.test.ts (6 tests) 263ms
stderr | src/__tests__/AC-015-billing-safety.test.ts > AC-015 > AC-015-06: Recorded billing with the correct bearer charges the pro-rata amount
[recorded-billing] payment-link email failed: RESEND_API_KEY not set

 ✓ src/__tests__/AC-015-billing-safety.test.ts (8 tests) 305ms
 ✓ src/__tests__/AC-004-session-audio.test.ts (7 tests) 98ms
 ✓ src/__tests__/quiz-serverless-api.test.ts (8 tests) 55ms
 ✓ src/__tests__/AC-006-consent-notice.test.ts (5 tests) 382ms
 ✓ src/__tests__/AC-027-api-security.test.ts (7 tests) 187ms
 ✓ src/__tests__/AC-002-frontend-confirmation.test.ts (8 tests) 247ms
 ✓ src/__tests__/AC-003-operator-email.test.ts (10 tests) 399ms
 ✓ src/__tests__/AC-010-email.test.ts (3 tests) 189ms
 ✓ src/__tests__/AC-003-client-email.test.ts (9 tests) 298ms
 ✓ src/__tests__/AC-019-retire-superseded-tests.test.ts (4 tests) 156ms
 ✓ src/__tests__/AC-007-bookings.test.ts (8 tests) 392ms
 ✓ src/__tests__/AC-003-direct-path-emails.test.ts (3 tests) 349ms
 ✓ src/__tests__/AC-030-01-tracking.test.ts (6 tests) 165ms
 ✓ src/__tests__/AC-022-06-record-room.test.ts (6 tests) 108ms
 ✓ src/__tests__/AC-013-deployment-config.test.ts (3 tests) 228ms
 ✓ src/__tests__/AC-007-reschedule-validation.test.ts (17 tests) 159ms
 ✓ src/__tests__/AC-008-customer-name-form.test.ts (7 tests) 228ms
 ✓ src/__tests__/mutation-webhook-characterization.test.ts (57 tests) 327ms
 ✓ src/__tests__/PROP-meeting-url.test.ts (6 tests) 84ms
 ✓ src/__tests__/booking-qualification.test.ts (4 tests) 178ms
 ✓ src/__tests__/AC-008-direct-name.test.ts (1 test) 49ms
 ✓ src/__tests__/AC-031-07-calendar-api.test.ts (6 tests) 38ms
 ✓ src/__tests__/AC-005-disk-guard.test.ts (11 tests) 331ms
 ✓ src/__tests__/AC-006-missed-meeting.test.ts (7 tests) 72ms
 ✓ src/__tests__/AC-004-auto-record-module.test.ts (6 tests) 288ms
 ✓ src/__tests__/mutation-recorded-billing-characterization.test.ts (47 tests) 211ms
 ✓ src/__tests__/AC-009-gcal-event.test.ts (5 tests) 108ms
 ✓ src/__tests__/AC-016-email-safety.test.ts (9 tests) 172ms
 ✓ src/__tests__/AC-008-recording-folders.test.ts (8 tests) 122ms
 ✓ src/__tests__/AC-022-06-pulse-sink.test.ts (5 tests) 48ms
stderr | src/__tests__/AC-008-webhook.test.ts > AC-008 > AC-008-03: Invalid signature rejected with zero side effects
[stripe-webhook] signature verification failed: invalid sig

stderr | src/__tests__/AC-008-webhook.test.ts > AC-008 > AC-008-05: Calendar failure yields retryable response without email
[stripe-webhook] calendar event creation failed: graph fail

stderr | src/__tests__/AC-008-webhook.test.ts > AC-008 > AC-008-06: Email failure after calendar success yields retryable response
[stripe-webhook] operator email failed: email fail

 ✓ src/__tests__/AC-008-webhook.test.ts (6 tests) 58ms
 ✓ src/__tests__/AC-005-free-hour.test.ts (5 tests) 35ms
 ✓ src/__tests__/AC-006-notice-webhook.test.ts (3 tests) 206ms
 ✓ src/__tests__/AC-007-calendar-move.test.ts (10 tests) 119ms
 ✓ src/__tests__/AC-008-operator-email-name.test.ts (4 tests) 155ms
 ✓ src/__tests__/AC-005-home-install.test.ts (7 tests) 105ms
 ✓ src/__tests__/AC-031-10-ad-metrics.test.ts (7 tests) 37ms
 ✓ src/__tests__/AC-020-document-head.test.ts (2 tests) 173ms
 ✓ src/__tests__/PROP-participants.test.ts (9 tests) 96ms
 ✓ src/__tests__/AC-022-06-m365-consent.test.ts (10 tests) 253ms
 ✓ src/__tests__/AC-003-calendar-link.test.ts (6 tests) 128ms
 ✓ src/__tests__/AC-027-competitive-docs.test.ts (7 tests) 119ms
 ✓ src/__tests__/PROP-consent-notice.test.ts (8 tests) 90ms
 ✓ src/__tests__/PROP-ad-metrics.test.ts (4 tests) 277ms
 ✓ src/__tests__/AC-030-02-scoring.test.ts (7 tests) 32ms
 ✓ src/__tests__/AC-031-11-ads-api.test.ts (5 tests) 89ms
 ✓ src/__tests__/billing-free-mode.test.tsx (4 tests) 42ms
 ✓ src/__tests__/AC-031-09-postgres.test.ts (2 tests) 61ms
 ✓ src/__tests__/AC-006-bot-adapter.test.ts (31 tests | 1 skipped) 159ms
 ✓ src/__tests__/api-function-budget.test.ts (3 tests) 29ms
 ✓ src/__tests__/AC-007-token-store.test.ts (8 tests) 122ms
 ✓ src/__tests__/AC-031-07-calendar-ui.test.ts (3 tests) 946ms
   ✓ AC-031 Task 7b & 7c — Calendar and Reservar tabs (3)
     ✓ AC-031-40: week view lists Tuesday booking in Europe/Madrid time 336ms
     ✓ AC-031-41: empty week shows Sin reservas esta semana and error shows alert 472ms
 ✓ src/__tests__/AC-031-12-summary-ui.test.ts (3 tests) 927ms
   ✓ AC-031 Task 12 — Resumen monthly summary tab (3)
     ✓ AC-031-63: computes monthly ratios from totals rather than averaged ratios 777ms
 ✓ src/__tests__/AC-031-11-ads-ui.test.ts (2 tests) 734ms
   ✓ AC-031 Task 11b — Anuncios Meta tab (2)
     ✓ AC-031-61: empty state shows copy and Nueva nota button with real-life placeholders 504ms
 ✓ src/__tests__/AC-027-security-headers.test.ts (3 tests) 30ms
 ✓ src/__tests__/AC-022-06-session.test.ts (12 tests) 60ms
 ✓ src/__tests__/AC-005-e2e-journeys.test.ts (6 tests) 47ms
 ✓ src/__tests__/AC-004-customer-brief.test.ts (9 tests) 78ms
 ✓ src/__tests__/AC-020-e2e-landing.test.ts (5 tests) 57ms
 ✓ src/__tests__/AC-017-idempotency.test.ts (6 tests) 78ms
 ✓ src/__tests__/AC-006-branded-link.test.ts (8 tests) 90ms
 ✓ src/__tests__/AC-006-record-threshold.test.ts (8 tests) 20ms
 ✓ src/__tests__/AC-014-providers-recorded-billing.test.ts (2 tests) 20ms
 ✓ src/__tests__/AC-004-e2e-journeys.test.ts (6 tests) 35ms
 ✓ src/__tests__/AC-020-locale-parity.test.ts (2 tests) 26ms
 ✓ src/__tests__/AC-004-issue-delivery.test.ts (6 tests) 52ms
 ✓ src/__tests__/AC-008-stripe-metadata-name.test.ts (1 test) 43ms
 ✓ src/__tests__/AC-006-participant-count.test.ts (7 tests) 31ms
 ✓ src/__tests__/AC-005-pipeline-docs.test.ts (5 tests) 49ms
 ✓ src/__tests__/AC-024-design-foundation.test.ts (3 tests) 60ms
 ✓ src/__tests__/AC-022-06-billing-reservation.test.ts (6 tests) 31ms
 ✓ src/__tests__/AC-006-recordings-location.test.ts (6 tests) 44ms
 ✓ src/__tests__/AC-023-static-html.test.ts (2 tests) 32ms
 ✓ src/__tests__/AC-007-token.test.ts (5 tests) 48ms
 ✓ src/__tests__/AC-031-02-session-token.test.ts (6 tests) 16ms
 ✓ src/__tests__/AC-023-legal-entity.test.ts (6 tests) 38ms
 ✓ src/__tests__/AC-004-runbook.test.ts (4 tests) 35ms
 ✓ src/__tests__/AC-005-home-runbook.test.ts (3 tests) 17ms
 ✓ src/__tests__/AC-008-webhook-name.test.ts (2 tests) 21ms
 ✓ src/__tests__/AC-022-06-parse-args.test.ts (8 tests) 15ms
 ✓ src/__tests__/AC-005-gitignore.test.ts (1 test) 24ms
 ✓ src/__tests__/AC-008-recording-resolve-name.test.ts (2 tests) 19ms
 ✓ src/__tests__/AC-004-pricing.test.ts (6 tests) 19ms
 ✓ src/__tests__/AC-002-env-docs-cleanup.test.ts (2 tests) 31ms
 ✓ src/__tests__/AC-024-test-migration.test.ts (2 tests) 19ms
 ✓ src/__tests__/AC-031-08-e2e-journey.test.ts (4 tests) 19ms
 ✓ src/__tests__/AC-027-privacy-analytics-disclosure.test.ts (2 tests) 9ms

 Test Files  164 passed (164)
      Tests  1153 passed | 1 skipped (1154)
   Start at  09:33:34
   Duration  84.88s (environment 63%, tests 19%, setup 10%, import 5%, transform 2%, worker 1%)

Environment  jsdom was created 164 times · 502.81s total, 63% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

## Quality gates

# Build Report — 031-admin-login

## Summary
Implemented spec `031-admin-login` (Tasks 1–12): admin password verification (`scrypt` + `timingSafeEqual`), HMAC-SHA256 signed 8 h session tokens, catch-all `/api/admin/[...route].ts` dispatcher with CSRF/Origin checks, durable Upstash Redis brute-force lockout (5/IP, 20 global, 15 min TTL, fail-closed 503), `/api/admin/session`, `/api/admin/config`, `/api/admin/bookings` (cal.diy API v2 proxy), Neon Postgres `ad_notes` migration + parameterized CRUD `/api/admin/ads`, pure Meta Ads metrics & monthly summary, `/login` SPA route (suppressing `CookieConsentBanner` and `captureAttribution()`, injecting `<meta name="robots" content="noindex">` + `vercel.json` `X-Robots-Tag: noindex, nofollow`), accessible tabbed admin panel (`--color-accent` → `--color-accent-hover` gradient), "Calendario" / "Reservar" / "Anuncios Meta" / "Resumen" tabs, and zero-dep E2E journey `tests/e2e/admin-login.e2e.ts`.

## Complexity & Principles Summary
- ESLint `complexity` (≤6): 0 errors across the entire repository (`npm run lint`, exit 0).
- Design-principles gate (`scripts/check-code-principles.sh -BaseRef main`): 0 FAILs (exit 0).
- Principles budget (`scripts/principles-budget.sh --strict`): 0 changed files over threshold (exit 0).
- Property tests (`fast-check`): `src/__tests__/PROP-admin-session.test.ts` and `src/__tests__/PROP-ad-metrics.test.ts` green.

## Gate Results

| Gate ID | Script / Command | Exit | At (UTC) | Verdict |
|---|---|---|---|---|
| `traceability` | `bash .standards/scripts/check-scenario-traceability.sh --spec 031-admin-login` | `0` | `2026-12-26T08:35:24Z` | PASS (65/65 scenarios traced) |
| `complexity-and-principles` | `bash .standards/scripts/check-code-principles.sh -BaseRef main` | `0` | `2026-12-26T08:35:47Z` | PASS (0 FAILs) |
| `secrets` | `bash .standards/scripts/check-no-hardcoded-secrets.sh` | `0` | `2026-12-26T08:36:05Z` | PASS |
| `lint` | `npm run lint` | `0` | `2026-12-26T08:35:27Z` | PASS (0 errors) |
| `build` | `npm run build` | `0` | `2026-12-26T08:33:26Z` | PASS |
| `format` | `npm run format:check` | `0` | `2026-12-26T08:33:26Z` | PASS |
| `full-test-suite` | `npm test` | `0` | `2026-12-26T08:35:04Z` | PASS (164 files, 1153 passed, 1 skipped) |

## Final Test Status

command: npm test
exit: 0
at: 2026-12-26T08:35:04Z

Test Files  164 passed (164)
Tests  1153 passed | 1 skipped (1154)

## Final Audit Resolution (`32-final-audit.md`)
- **Incomplete**: All listed items (Tasks 6, 7b/7c, 8, 11b, 12; principles-budget splits across backend/domain/UI modules; ESLint complexity fixes) are implemented and verified green.
- **Assumed without checking**: Initial `npm test` timeouts were caused by parallel CPU contention; solo `npm test` passed 164/164 files (1153 passed, 0 failed). `npm run build` (`tsc -b && vite build`) passed cleanly.
- **Not exercised**: Live Upstash Redis, live Neon Postgres, live cal.diy API v2, and live preview Playwright/CDP E2E execution require deployed preview env vars (`REXI_E2E_ADMIN_URL`, `REXI_E2E_ADMIN_USERNAME`, `REXI_E2E_ADMIN_PASSWORD`); all contracts are deterministically tested with fakes and ready for post-deploy E2E verification.

## Remediation Record
none

## Mutation testing

command: .standards/scripts/run-mutation.sh --tier mvp --risk standard --evidence specs/031-admin-login/30-report.md
exit: 0
at: 2026-12-26T08:37:15Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: SKIP
reason: skipped (tier: mvp)

Autopilot: true
Autopilot decisions: 1

## 32-final-audit.md

# Final audit — 031-admin-login

Recorded before the first fix/implementation pass in this builder session.

## Incomplete
- Task 6 (`/login` route, `isLoginPath`, `App.tsx` CookieConsentBanner & `captureAttribution` suppression, `vercel.json` `X-Robots-Tag`, login form, accessible tabbed panel with `--color-accent` → `--color-accent-hover` gradient, logout, AC-031-29..35).
- Task 7b/7c ("Calendario" week view Mon–Sun Europe/Madrid and "Reservar" `/embed` iframe tab, AC-031-40..42).
- Task 8 (`tests/e2e/admin-login.e2e.ts` zero-dep executable journey + Playwright-MCP playbook header targeting `REXI_E2E_ADMIN_URL`, AC-031-43..46).
- Task 11b ("Anuncios Meta" tab: list, create/edit form with real-life placeholders, delete confirmation, empty state, AC-031-61..62).
- Task 12 ("Resumen" monthly summary tab, AC-031-63..65).
- Principles-budget violations in 5 newly created backend/domain files (`api/_lib/admin/ads.ts`, `api/_lib/admin/adsStore.ts`, `api/_lib/admin/caldiyClient.ts`, `api/_lib/admin/login.ts`, `src/domain/adNoteValidation.ts`) and ESLint complexity errors in `ads.ts`, `bookingsRange.ts`, and `AC-031-09-postgres.test.ts`.
- Full test suite failures observed in initial run (to be diagnosed once `npm test` completes).

## Assumed without checking
- Whether existing `npm test` failures are caused by moving `api/bookings/config.ts` → `api/_lib/bookingsConfig.ts` or another pre-existing interaction.
- Whether `npm run build` (`tsc -b && vite build`) passes cleanly with the current admin backend/domain files.

## Not exercised
- Live Upstash Redis, live Neon Postgres, and live cal.diy API v2 endpoints (all covered via deterministic unit/acceptance tests with fakes and E2E journey targeting preview deployment).
- Live Playwright/CDP E2E execution against `REXI_E2E_ADMIN_URL` (requires deployed preview with admin test env vars; journey script syntax and assertions will be verified locally).

## 35-harness-issues.md

## Harness issue
Kind: environment
Task: spec-builder
At: 2026-12-26T08:01:58Z
Detail: github-copilot/claude-sonnet-5.5 exceeded monthly quota in opencode --standalone


## 40-deploy.md

# Deploy evidence

Deploy URL: https://rexi-ai-git-spec-031-admin-login-danielbueno76-4270s-projects.vercel.app
Build status: pass
Health check: pass (HTTP 200)
E2E: pass
Verdict: PASS
Checked at: 2026-12-26T08:43:47Z

## 45-decisions.md

Condition: SPEC_BUILDER_MODEL (github-copilot/claude-sonnet-5.5) hit monthly quota
Options: Stop build or fall back to documented Preset C SPEC_BUILDER_MODEL=deepseek/deepseek-flash
Chosen: Override SPEC_BUILDER_MODEL=deepseek/deepseek-flash for this run
Why: Preset C is documented in config/model.local.env and DEEPSEEK_API_KEY is configured
Reversibility: Per-run env override; no tracked file modified
At: 2026-12-26T08:02:11Z

