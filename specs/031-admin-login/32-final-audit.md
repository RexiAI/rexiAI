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
