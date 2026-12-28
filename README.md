# RexiAI — Landing + Quiz Funnel + Admin

React 19 + Vite + TypeScript SPA on Vercel with serverless APIs.

## Env setup

1. Copy `.env.example` to `.env` and fill values.
2. Main vars (server-side unless noted):
   - `RESEND_API_KEY`, `RESEND_FROM`/`EMAIL_FROM`, `OPERATOR_EMAIL`/`EMAIL_TO` — Resend sends the operator quiz notice and the visitor diagnostic email.
   - `CRON_SECRET` — bearer secret Vercel Cron sends to `/api/cron/outbox` and `/api/cron/reconcile` (fail closed when unset).
   - `CAL_WEBHOOK_SECRET` — HMAC-SHA256 secret for `/api/cal-webhook` (fail closed when unset).
   - `AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID`, `AIRTABLE_CONTACTS_TABLE` (default `Contacts`), `AIRTABLE_OPPORTUNITIES_TABLE` (default `Opportunities`) — CRM consumers.
   - `META_CAPI_TOKEN` (+ existing `META_PIXEL_ID`) — Meta Conversions API, sent only by the outbox worker.
   - `OUTBOX_ALERT_WEBHOOK_URL` — optional dead-letter alert webhook.
   - `MAKE_QUIZ_WEBHOOK_URL` — deprecated for the quiz path; Make is no longer orchestrated by the quiz endpoints.
   - `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `ADMIN_PASSWORD_SALT`, `ADMIN_SESSION_SECRET` — private `/login` panel.
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` — durable login lockout.
   - `CALDIY_API_URL`, `CALDIY_API_KEY`, `ADMIN_CALENDAR_URL` — admin calendar (cal.diy) and reconciliation.
   - `DATABASE_URL` — Postgres (Neon) for admin ad notes and the delivery ledger (inbox/outbox/booking state).
   - `VITE_*` — public build-time values (`VITE_LEGAL_*`, quiz webhooks, Cal.com URLs).

## Routes

- `/` — landing page (diagnostic CTA → `/quiz`, direct link to Cal.com).
- `/quiz` → `/resultado` — DLP diagnostic funnel; qualified results embed Cal.com.
- `/privacy`, `/legal` — legal pages.
- `/login` — private admin panel (Calendario, Reservar, Anuncios Meta, Resumen).

## APIs

- `GET /api/config` — public billing copy flag.
- `POST /api/quiz-submit` — validates the quiz payload, writes the delivery inbox plus its outbox jobs atomically and returns `202 { event_id }`. Requires an `Idempotency-Key` UUID header. No provider is called in the request path.
- `POST /api/quiz-noencaja` — same atomic write contract for the non-qualified follow-up; returns `202 { event_id }` and enqueues only the operator email.
- `POST /api/cal-webhook` — verifies the HMAC signature, persists the Cal.com event and applies the booking state machine in one transaction; returns `200 { ok: true, duplicate }`.
- `GET /api/submissions/:id` — per-channel delivery state and job traceability for one `event_id` (no payload or PII).
- `GET /api/cron/outbox` — Vercel Cron entry point (`CRON_SECRET`): claims and processes one outbox batch (Resend, Airtable CRM, Meta CAPI).
- `GET /api/cron/reconcile` — Vercel Cron entry point (`CRON_SECRET`): reconciles recent Cal.com bookings and recovers expired outbox leases.
- `/api/admin/*` — admin session, login/logout, calendar bookings, ad notes.

Make is no longer the quiz orchestrator: the outbox worker delivers email, CRM and Meta work
after the request returns `202 { event_id }`.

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
