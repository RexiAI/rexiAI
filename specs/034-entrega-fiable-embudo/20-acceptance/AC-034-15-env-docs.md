# AC-034: Environment, documentation and Make retirement

## AC-034-82 — Environment example documents every new server-side variable
Given `.env.example` is read
Then it lists `CRON_SECRET`, `CAL_WEBHOOK_SECRET`, `AIRTABLE_API_KEY`, `AIRTABLE_BASE_ID`, `AIRTABLE_CONTACTS_TABLE`, `AIRTABLE_OPPORTUNITIES_TABLE`, `META_CAPI_TOKEN` and `OUTBOX_ALERT_WEBHOOK_URL` as server-only placeholders
And the table defaults are `AIRTABLE_CONTACTS_TABLE=Contacts` and `AIRTABLE_OPPORTUNITIES_TABLE=Opportunities`
And `MAKE_QUIZ_WEBHOOK_URL` is marked deprecated for the quiz path
And no new secret uses a `VITE_` prefix

## AC-034-83 — README documents the asynchronous delivery flow
Given `README.md` is read
Then it documents `POST /api/quiz-submit` and `POST /api/quiz-noencaja` returning `202 { event_id }`
And it documents `/api/submissions/:id`, `/api/cal-webhook`, `/api/cron/outbox` and `/api/cron/reconcile`
And it documents the new environment variables and states that Make is no longer the quiz orchestrator

## AC-034-84 — Quiz endpoints contain no synchronous provider orchestration
Given `api/quiz-submit.ts` and `api/quiz-noencaja.ts` are read
Then neither imports or calls `sendQuizLeadToMake`, `sendResendEmail` or any Meta/Airtable client
And existing tests asserting synchronous 200 channel flags or a Make call on submission are updated to the new 202 contract

## AC-034-85 — Missing provider credentials fail explicitly and tests use doubles
Given each provider or secret is absent in turn
When the corresponding endpoint or consumer runs
Then it reports one of `DELIVERY_STORE_NOT_CONFIGURED`, `CRON_NOT_CONFIGURED`, `CAL_WEBHOOK_NOT_CONFIGURED`, `EMAIL_NOT_CONFIGURED`, `CRM_NOT_CONFIGURED` or `META_NOT_CONFIGURED`
And it never returns a fake successful delivery
And the test suite passes with no live external credentials or network access

## AC-034-86 — Outbox schema and relay gates pass with no hardcoded secrets
Given the repository is checked with the house gates
When `.standards/scripts/lint-outbox-schema.sh` runs
Then it exits 0
And when `.standards/scripts/check-outbox-relay.sh` runs it exits 0
And `.standards/scripts/check-no-hardcoded-secrets.sh` exits 0
And no secret, token, webhook URL or personal data appears in source, docs, logs or test output
