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
