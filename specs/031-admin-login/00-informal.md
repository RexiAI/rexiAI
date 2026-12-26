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
