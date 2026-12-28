# Final Audit — 034-entrega-fiable-embudo

## Incomplete

- None. All 15 tasks and all 86 acceptance scenarios (AC-034-01..AC-034-86) are implemented and traced to tests.

## Assumed without checking

- **Postgres/Neon adapter behaviour.** `createSqlDeliveryStore` is exercised only through a fake `DeliverySqlClient` (parameterization and transaction-call assertions) and the migration/query text is validated statically (`lint-outbox-schema.sh` + assertions). No live Neon/Postgres instance was available to run the migration or the `FOR UPDATE SKIP LOCKED` claim under real concurrency.
- **Airtable column names.** The real template columns (`First Name`, `Email`, `Phone`, `Estimated Value`, `Quiz Event ID`, `Title`, `Opportunity Name`, `Stage`, `Contacts`, `Opportunity Value`, `Source Event ID`, `Booking UID`, `Booking Status`, `Booking Start`, `Booking Event Key`) were taken from the approved Task 9 mapping; no live Airtable base was queried.
- **Vercel routing.** `/api/submissions/:id` → `/api/submissions?id=:id` relies on the rewrite declared in `vercel.json`; verified by reading `vercel.json`, not by a live Vercel deploy. Vercel Cron delivery of `CRON_SECRET` was not observed live.
- **Conformance tier.** Property tests were written assuming the `production` tier declared in `AGENTS_REXIAI.md`.
- **Branch state.** The working tree is on branch `spec/033-make-crm-diagnostic-email` with `specs/034-entrega-fiable-embudo/` untracked. The builder does not create/switch branches or commit; `scripts/open-spec-pr.sh` owns the branch precondition (`spec/034-entrega-fiable-embudo`) and commit/push carve-out.

## Not exercised

- Live Resend, Airtable, Meta Graph API and Cal.com/cal.diy requests — every provider is a fetch double; no live credentials or network access were used.
- Real Vercel Cron scheduling, real Vercel production deploy verification (stage 5c), and browser E2E of the retry flows (the idempotency-key retry behaviour is covered through the `usePendingIdempotencyKey` hook and `useNoEncajaFollowUp` component harness).
- Mutation testing — stage 5a (`scripts/run-mutation.sh --evidence`) owns the `## Mutation testing` block; the builder never writes it.
