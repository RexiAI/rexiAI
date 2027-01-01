# RexiAI — Landing + Quiz Funnel + Admin

React 19 + Vite + TypeScript SPA on Vercel with serverless APIs.

## Env setup

1. Copy `.env.example` to `.env` and fill values.
2. Main vars (server-side unless noted):
   - `RESEND_API_KEY`, `RESEND_FROM`/`EMAIL_FROM`, `OPERATOR_EMAIL`/`EMAIL_TO` — Resend sends the operator quiz notice and the visitor diagnostic email.
   - `CRON_SECRET` — bearer secret sent by the external scheduler to `/api/cron/outbox` and `/api/cron/reconcile` (fail closed when unset).
   - `CAL_WEBHOOK_SECRET` — HMAC-SHA256 secret for `/api/cal-webhook` (fail closed when unset).
   - `AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID`, `AIRTABLE_CONTACTS_TABLE` (default `Contacts`), `AIRTABLE_OPPORTUNITIES_TABLE` (default `Opportunities`) — CRM consumers.
   - `META_CAPI_TOKEN` (+ existing `META_PIXEL_ID`) — Meta Conversions API, sent only by the outbox worker.
   - `OUTBOX_ALERT_WEBHOOK_URL` — optional dead-letter alert webhook.
   - `MAKE_QUIZ_WEBHOOK_URL` — deprecated for the quiz path; Make is no longer orchestrated by the quiz endpoints.
   - `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH`, `ADMIN_PASSWORD_SALT`, `ADMIN_SESSION_SECRET` — private `/login` panel.
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` — durable login lockout.
   - `CALDIY_API_URL`, `CALDIY_API_KEY`, `ADMIN_CALENDAR_URL` — admin calendar (cal.diy) and reconciliation.
   - `DELIVERY_DATABASE_URL` — dedicated Postgres (Neon branch) for the delivery ledger (inbox/outbox/booking state). `DATABASE_URL` remains the admin database and is used only as fallback if the dedicated variable is absent.
   - `VITE_*` — public build-time values (`VITE_LEGAL_*`, quiz webhooks, Cal.com URLs).

## Routes

- `/` — landing page (diagnostic CTA → `/quiz`, direct link to Cal.com).
- `/quiz` — static entry `quiz.html`: 5-question cybersecurity/DLP funnel (Microsoft 365 and Google Workspace) → contact form → `/result`.
- `/result` — static entry `result.html` (legacy `/resultado` 301-redirects here):
  qualified results show the exposure score and embed Cal.com; non-qualified results show the follow-up form.
- `/thank-you` — static entry `thank-you.html` (legacy `/gracias` 301-redirects here): WhatsApp confirmation page after booking.
- `/privacy`, `/legal` — legal pages.
- `/login` — private admin panel (Calendario, Reservar, Anuncios Meta, Resumen).

The retired React funnel components and domain stay in `src/` but are no longer routed
from the SPA. `anteriores/` holds byte-identical copies of the old pages for reference;
it is excluded by `.vercelignore`, not imported anywhere, and not published.

## APIs

- `GET /api/config` — public billing copy flag.
- `POST /api/quiz-submit` — validates the quiz payload, writes the delivery inbox plus its outbox jobs atomically and returns `202 { event_id }`. Requires an `Idempotency-Key` UUID header. No provider is called in the request path.
- `POST /api/quiz-noencaja` — same atomic write contract for the non-qualified follow-up; returns `202 { event_id }` and enqueues only the operator email.
- `POST /api/cal-webhook` — verifies the HMAC signature, persists the Cal.com event and applies the booking state machine in one transaction; returns `200 { ok: true, duplicate }`.
- `GET /api/submissions/:id` — per-channel delivery state and job traceability for one `event_id` (no payload or PII).
- `GET /api/cron/outbox` — external scheduler entry point (`CRON_SECRET`): claims and processes one outbox batch (Resend, Airtable CRM, Meta CAPI).
- `GET /api/cron/reconcile` — external scheduler entry point (`CRON_SECRET`): reconciles recent Cal.com bookings and recovers expired outbox leases.
- `/api/admin/*` — admin session, login/logout, calendar bookings, ad notes.

Make is no longer the quiz orchestrator: the outbox worker delivers email, CRM and Meta work
after the request returns `202 { event_id }`.

Delivery storage is provisioned on the isolated Neon branch `embudo2-delivery` (project `rexi-ai-admin-postgres`); migrations `002-delivery-ledger.sql` and the Cuadra `001_delivery_pipeline.sql` are applied there. The admin database remains on `DATABASE_URL`.

## External scheduler (cron-job.org)

Vercel Hobby only accepts daily cron jobs, so `vercel.json` deliberately declares **no crons**; otherwise the deployment is rejected before building. GitHub Actions is not used: scheduled workflows have a minimum interval of five minutes and private-repo minutes are limited.

The free **cron-job.org** plan allows jobs every minute without a fixed technical job limit (fair use applies). Configure server-only `CRON_SECRET` in Vercel, then create GET jobs with header `Authorization: Bearer <CRON_SECRET>`:

| Job            | URL                                          | Schedule         |
| -------------- | -------------------------------------------- | ---------------- |
| Outbox         | `https://www.rexi-ai.com/api/cron/outbox`    | every minute     |
| Reconciliation | `https://www.rexi-ai.com/api/cron/reconcile` | hourly, minute 0 |

Both endpoints are safe to retry: leasing, dedup keys and deterministic Meta event IDs prevent duplicate effects. Keep the secret out of URLs, screenshots and logs. In previews use the protected preview URL and its bypass mechanism, not the production domain.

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

### Local walkthrough of the funnel pages

`npm run dev` serves the three static funnel pages at
`http://localhost:5173/quiz`, `http://localhost:5173/result` and
`http://localhost:5173/thank-you` (the dev and preview servers rewrite `/quiz`,
`/result`, `/resultado`, `/thank-you`, `/gracias` to the matching HTML entry, like production).

In local mode (`localhost` / `127.0.0.1`) the webhook and the Meta Pixel are
simulated: no request leaves the browser, the quiz prints and stores the payload in
`window.__payload`, and pixel events are recorded in `window.__eventos` instead of
loading `connect.facebook.net`.

Check every branch at **375×548** (question and all options visible without
vertical scrolling, illustration hidden) and at **1280 px** (illustration visible):

- encaja (with date),
- encaja without date,
- no encaja,
- entorno filter exit (`otro`: fuera de Microsoft 365/Google Workspace).
