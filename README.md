# RexiAI — Landing + Quiz Funnel + Admin

React 19 + Vite + TypeScript SPA on Vercel with serverless APIs.

## Env setup

1. Copy `.env.example` to `.env` and fill values.
2. Main vars:
   - `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_TO` — quiz lead notification emails (Resend).
   - `META_CAPI_TOKEN`, `META_PIXEL_ID` — Meta Conversions API for `/api/quiz-submit`.
   - `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `ADMIN_PASSWORD_SALT`, `ADMIN_SESSION_SECRET` — private `/login` panel.
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` — durable login lockout.
   - `CALDIY_API_URL`, `CALDIY_API_KEY`, `ADMIN_CALENDAR_URL` — admin calendar (cal.diy).
   - `DATABASE_URL` — Postgres (Neon) for admin ad notes.
   - `VITE_*` — public build-time values (`VITE_LEGAL_*`, quiz webhooks, Cal.com URLs).

## Routes

- `/` — landing page (diagnostic CTA → `/quiz`, direct link to Cal.com).
- `/quiz` → `/resultado` — DLP diagnostic funnel; qualified results embed Cal.com.
- `/privacy`, `/legal` — legal pages.
- `/login` — private admin panel (Calendario, Reservar, Anuncios Meta, Resumen).

## APIs

- `GET /api/config` — public billing copy flag.
- `POST /api/quiz-submit`, `POST /api/quiz-noencaja` — quiz lead delivery.
- `/api/admin/*` — admin session, login/logout, calendar bookings, ad notes.

## Local dev

```
npm install
npm run dev
```

APIs run as Vercel functions under `api/`. Locally they need a plain-Node host —
`vite dev` serves only the SPA and proxies `/api/*` to port 3000:

```
npx -y tsx scripts/dev-api-server.mjs     # terminal A — loads .env, :3000
npm run dev                               # terminal B — :5173
```
