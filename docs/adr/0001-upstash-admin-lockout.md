# ADR 0001 — Upstash Redis for durable admin login lockout

## Status

Accepted (spec 031 Task 4).

## Context

`POST /api/admin/login` needs a brute-force lockout that holds across Vercel
lambda instances and cold starts. The existing in-memory limiter
(`src/domain/rateLimit.ts`) is per-instance and best-effort only; it cannot
enforce "5 failures per IP / 20 globally in 15 minutes" globally.

## Decision

Use `@upstash/redis` (REST client, no persistent connection) behind a small
`LoginAttemptStore { recordFailure, failures, reset }` interface. Keys carry a
15-minute Redis `EXPIRE`; both a per-IP key and a global key are incremented on
each failure. When `UPSTASH_REDIS_REST_URL`/`UPSTASH_REDIS_REST_TOKEN` are unset
or the store is unreachable, login fails closed with `503 ADMIN_NOT_CONFIGURED`
— the check is never skipped. The in-memory limiter stays as an extra layer.

## Alternatives considered

- **Vercel Firewall / WAF rate rule** — no per-IP durable counters visible to
  the app, plan-dependent, and cannot implement the global cap with the same
  429 envelope as the endpoint.
- **TOTP / 2FA** — stronger authentication but a different product scope; not
  a lockout mechanism and adds enrolment UX the owner did not ask for.
- **In-memory counters only** — defeated by parallel lambdas and cold starts.

## Consequences

- One new runtime dependency and two server-side env vars.
- Tests inject an in-memory double with TTL semantics; production uses Upstash.
- Lockout is fail-closed: a Redis outage blocks admin login until it recovers.
