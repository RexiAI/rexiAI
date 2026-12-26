# ADR 0002 — Neon Postgres for admin ad notes

## Status

Accepted (spec 031 Task 9).

## Context

The admin panel's "Anuncios Meta" and "Resumen" tabs need durable, relational
storage for ad campaign notes with typed columns, ranges, and CHECK
constraints. The repo currently has no database: Stripe metadata and Upstash
were enough for earlier specs.

## Decision

Use Neon Postgres via `@neondatabase/serverless` (HTTP driver, Vercel-friendly)
with `DATABASE_URL` as the single connection secret. A checked-in migration
creates `ad_notes` with the columns and CHECK constraints fixed by spec 031
Task 10. All queries use parameterized SQL (`$1` placeholders) — no string
interpolation of values. When `DATABASE_URL` is unset, the admin ads endpoints
return `503 ADMIN_DB_NOT_CONFIGURED` (fail closed).

## Alternatives considered

- **Upstash Redis JSON documents** — no relational queries, no CHECK
  constraints, and ratio aggregation for the monthly summary would move into
  application code without schema guarantees.
- **Supabase** — richer platform than needed for one table; adds a separate
  auth/postgrest surface and another provider account.

## Consequences

- One new runtime dependency and one server-side env var.
- Migration must be applied before the admin ads features work.
- Unit tests verify the migration SQL and parameterized query construction
  without needing a live database.
