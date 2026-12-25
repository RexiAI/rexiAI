# Security Review: RexiAI

Review date: 2026-12-21

## Scope

Reviewed repository surfaces: `src/`, `api/`, `scripts/`, `deploy/`, `.github/workflows/`, `.env.example`, `.gitignore`, assessed against every control in `.standards/docs/SECURITY.md`.

Live probing of the deployed Vercel surface (`www.rexi-ai.com`) is in scope. The VPS recording surfaces under `deploy/` are not publicly addressable from this review and are assessed from repository configuration only. Read-only live checks performed: HTTP security headers, CORS, CSRF (cookie issuance), TLS, error leakage, and webhook fail-closed behavior.

Explicitly excluded: load or DoS testing, exploitation, fuzzing, credential or secret-value inspection, and any state-changing or destructive action. Only GET, HEAD and one body-less POST to a signature-checked endpoint were sent.

## Live Surface Probe

All probes ran on 2026-12-21 with `curl` (read-only). Expected results derive from `.standards/docs/SECURITY.md`.

| #   | Surface                                                                       | Probe date | Method / command    | Observed                                                                                     | Expected                         | Result                                                                                | Evidence         |
| --- | ----------------------------------------------------------------------------- | ---------- | ------------------- | -------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------- | ---------------- |
| 1   | TLS `https://www.rexi-ai.com`                                                 | 2026-12-21 | `curl -vI`          | TLSv1.3, certificate expires 2027-03-10                                                      | TLS 1.2+                         | PASS                                                                                  | handshake log    |
| 2   | HSTS `https://rexi-ai.com/`                                                   | 2026-12-21 | `curl -I`           | 308 to `www`, `strict-transport-security: max-age=63072000`                                  | HTTPS enforced with HSTS         | PASS                                                                                  | response headers |
| 3   | Security headers `https://www.rexi-ai.com/`                                   | 2026-12-21 | `curl -I`           | no `content-security-policy`, `x-frame-options`, `x-content-type-options`, `referrer-policy` | present                          | FAIL (SEC-027-05)                                                                     | response headers |
| 4   | CORS `GET /api/availability` with `Origin: https://evil.example`              | 2026-12-21 | `curl -i -H Origin` | HTTP 200, no `access-control-*` headers                                                      | no cross-origin grant            | PASS                                                                                  | response headers |
| 5   | Webhook fail-closed `POST /api/stripe-webhook` (no body, no signature)        | 2026-12-21 | `curl -X POST`      | 400 `INVALID_SIGNATURE`, message `Missing signature`; no processing                          | rejected, no side effects        | PASS (deployed build predates the Task 3 static message; takes effect on next deploy) | JSON body        |
| 6   | CSRF / cookies `GET /` and `/api/availability`                                | 2026-12-21 | `curl -I`           | no `set-cookie`                                                                              | no ambient credential            | PASS                                                                                  | response headers |
| 7   | Static CORS `GET /`                                                           | 2026-12-21 | `curl -I`           | `access-control-allow-origin: *` on static HTML                                              | no wildcard on credentialed data | PASS with note (SEC-027-06)                                                           | response headers |
| 8   | Error leakage `GET /api/stripe-webhook`, `GET /api/bookings/recorded-billing` | 2026-12-21 | `curl -i`           | 405 `METHOD_NOT_ALLOWED`, static message                                                     | static error                     | PASS                                                                                  | JSON body        |
| 9   | Unknown route `GET /api/nonexistent`                                          | 2026-12-21 | `curl -i`           | SPA index served with 200, no stack trace                                                    | no internal detail               | PASS                                                                                  | response         |
| 10  | VPS recording / Jitsi surfaces                                                | 2026-12-21 | not probed          | no public hostname documented                                                                | n/a                              | Skipped: not publicly addressable from this review, repository-only assessment        | `deploy/`        |

## Control Assessment

### Authentication

- Verdict: N/A
- Rationale: RexiAI exposes no end-user login, session or token-issuing surface. Public endpoints are anonymous booking calls; the only machine credential is the recorded-billing bearer, assessed under Internal and Machine-Facing Endpoints. Reschedule links use signed single-purpose tokens, not accounts.
- Evidence: `api/`, `src/domain/rescheduleToken.ts`

### Authorization

- Verdict: PASS
- Rationale: Each machine-facing route checks its own credential (`api/bookings/recorded-billing.ts` bearer, `api/stripe-webhook.ts` signature, reschedule HMAC token) before side effects. There are no roles or admin endpoints.
- Evidence: `api/bookings/recorded-billing.ts`, `api/stripe-webhook.ts`, `src/domain/rescheduleToken.ts`

### Data Encryption

- Verdict: PASS
- Rationale: All traffic is TLS. Live probe: TLSv1.3 with HSTS `max-age=63072000` on `www.rexi-ai.com`, certificate valid until 2027-03-10. The application stores no data at rest of its own; booking state lives in Stripe metadata and the Microsoft calendar, and recordings live on the operator VPS (`docs/recording-pipeline.md`). No field-level encryption is required for the data held.
- Evidence: `vercel.json`, `docs/recording-pipeline.md`, Live Surface Probe rows 1-2

### Secrets Management

- Verdict: PASS
- Rationale: Secrets are read from environment variables only. `.env*` is git-ignored and only `.env.example` files with placeholders are tracked. A grep of the report and the tracked env templates finds no credential values.
- Evidence: `.env.example`, `.gitignore`, `deploy/production/jitsi.env.example`

### Input Validation

- Verdict: PASS
- Rationale: Booking, checkout and reschedule inputs are validated at the API boundary (date, time, hours, email, name, company, notes length) before use.
- Evidence: `api/_lib/bookingsValidation.ts`, `src/domain/validation.ts`, `api/bookings/checkout.ts`

### SSRF

- Verdict: PASS
- Rationale: No handler fetches a URL supplied by a client. Outbound calls go to fixed hosts (Stripe SDK, Microsoft Graph and login endpoints, Resend). `new URL` usage in `src/domain/meetingUrl.ts` only parses and validates meeting links that the system itself generated.
- Evidence: `src/domain/microsoftGraph.ts`, `src/domain/microsoftAuth.ts`, `src/domain/meetingUrl.ts`

### CSRF

- Verdict: N/A
- Rationale: No cookie or ambient-credential authentication exists. Booking calls are anonymous JSON posts and machine endpoints use a header bearer or a Stripe signature, so there is no browser-attached credential to forge. Live probe: no `Set-Cookie` observed.
- Evidence: `api/bookings.ts`, `api/bookings/recorded-billing.ts`, Live Surface Probe row 6

### CORS

- Verdict: PASS
- Rationale: The API sets no `Access-Control-*` headers. Live probe with a foreign `Origin` returned none from `/api/availability`. Static assets are served with `Access-Control-Allow-Origin: *` by the Vercel platform; they carry no credentialed data (see SEC-027-06).
- Evidence: `api/availability.ts`, Live Surface Probe rows 4 and 7

### Password Hashing

- Verdict: N/A
- Rationale: The product stores no passwords. There is no user database or login form.
- Evidence: `api/`, `src/`

### JWT Validation Checklist

- Verdict: N/A
- Rationale: No JWTs are issued or accepted. Reschedule tokens are opaque HMAC tokens verified server-side (`src/domain/rescheduleToken.ts`); the Microsoft refresh token is used only as an outbound credential.
- Evidence: `src/domain/rescheduleToken.ts`, `src/domain/microsoftAuth.ts`

### Upstream Error Responses Must Not Reach the Client

- Verdict: PASS
- Rationale: Before this spec five handlers returned `errorText(e)` to clients (SEC-027-01). They now log the cause server-side and return static messages with the original status and codes. Regression tests inject a sentinel and assert it never reaches the body.
- Evidence: `api/availability.ts`, `api/bookings/config.ts`, `api/bookings/checkout.ts`, `api/bookings/recorded-billing.ts`, `api/stripe-webhook.ts`, `src/__tests__/AC-027-api-security.test.ts`

### Escape User Data in Outbound HTML

- Verdict: PASS
- Rationale: Operator and client emails escape every interpolated user value at render time with `escapeHtml`.
- Evidence: `src/domain/emailHtml.ts`, `src/domain/emailDirect.ts`

### Internal and Machine-Facing Endpoints Fail Closed

- Verdict: PASS
- Rationale: `recorded-billing` returns 503 when its token is unset, 401 on mismatch, compares in constant time and authenticates before parsing. The Stripe webhook previously treated an unset signing secret as a 400 signature failure (SEC-027-02); it now returns 503 `NOT_CONFIGURED` before any side effect. Live probe: an unauthenticated POST to the webhook performed no processing.
- Evidence: `api/bookings/recorded-billing.ts`, `api/stripe-webhook.ts`, Live Surface Probe row 5

### Vulnerability Scanning

- Verdict: PASS
- Rationale: No scanning workflow existed (SEC-027-04). `.github/workflows/ci-security.yml` now calls the pinned standards reusable workflow for CodeQL (javascript-typescript) and Trivy on push and pull request to `main`.
- Evidence: `.github/workflows/ci-security.yml`

### Dependency Management

- Verdict: PASS
- Rationale: Dependencies are locked through `package-lock.json` and CI installs with `npm ci`. CodeQL and Trivy now cover dependency CVEs. Automated update PRs are not configured; this is advisory only.
- Evidence: `package.json`, `.github/workflows/ci.yml`, `.github/workflows/ci-security.yml`

### CI/CD Supply Chain

- Verdict: PASS
- Rationale: Sub-controls assessed individually.
  - Pwn requests: no workflow uses `pull_request_target`, `workflow_run` or `issue_comment`; enforced by `src/__tests__/AC-027-ci-supply-chain.test.ts`.
  - Pin third-party Actions and reusable workflows: every `uses:` is now a full 40-character SHA with a version comment (previously mutable tags and `@main`, SEC-027-03).
  - Caller permissions: each workflow declares least-privilege `permissions:`; `release.yml` keeps its existing grants, `ci-security.yml` grants `contents: read`, `actions: read`, `security-events: write` as the callee requires.
  - Checksum-verified binaries: no workflow downloads and executes a binary; N/A.
  - Agent permission loading: no agent is invoked from CI; N/A.
  - Untrusted model input: no model is invoked from CI; N/A.
  - Bounded automated-loop cost: no model-invoking loop or scheduled workflow exists; `mutation.yml` is manual (`workflow_dispatch`) and advisory.
  - Reusable-workflow inputs: callers pass only the literal `codeql-languages` value and the release secret; no workflow input is interpolated into a shell script.
- Evidence: `.github/workflows/ci.yml`, `.github/workflows/release.yml`, `.github/workflows/mutation.yml`, `.github/workflows/ci-security.yml`, `src/__tests__/AC-027-ci-supply-chain.test.ts`

## Findings

| ID         | Severity | SECURITY.md control                                     | Evidence                                                                                                                                                                    | Status                        |
| ---------- | -------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- |
| SEC-027-01 | Medium   | Upstream Error Responses Must Not Reach the Client      | `api/availability.ts`, `api/bookings/config.ts`, `api/bookings/checkout.ts`, `api/bookings/recorded-billing.ts`, `api/stripe-webhook.ts` returned `errorText(e)` to clients | Fixed (Task 2)                |
| SEC-027-02 | Medium   | Internal and Machine-Facing Endpoints Fail Closed       | `api/stripe-webhook.ts` treated an unset `STRIPE_WEBHOOK_SECRET` as a 400 signature error                                                                                   | Fixed (Task 3)                |
| SEC-027-03 | Medium   | CI/CD Supply Chain (pin Actions)                        | `.github/workflows/ci.yml`, `.github/workflows/release.yml` used mutable refs                                                                                               | Fixed (Task 4)                |
| SEC-027-04 | Low      | Vulnerability Scanning                                  | no CodeQL/Trivy workflow under `.github/workflows/`                                                                                                                         | Fixed (Task 4)                |
| SEC-027-05 | Low      | Input Validation / hardening (browser security headers) | Live probe row 3: no CSP, X-Frame-Options, X-Content-Type-Options or Referrer-Policy; `vercel.json` defined no headers                                                      | Fixed (Task 9)                |
| SEC-027-06 | Info     | CORS                                                    | Live probe row 7: Vercel serves public static assets with `access-control-allow-origin: *`; no credentialed data is on these paths                                          | Deferred, see Remediation Map |

## Remediation Map

| Finding    | Disposition                                                                                                                                                                                                                                                                                                           | Detail                                                                                                                                                                                                                                                                                                              |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SEC-027-01 | Fixed (Task 2)                                                                                                                                                                                                                                                                                                        | Static client envelopes, server-side logging, sentinel regression tests in `src/__tests__/AC-027-api-security.test.ts`.                                                                                                                                                                                             |
| SEC-027-02 | Fixed (Task 3)                                                                                                                                                                                                                                                                                                        | 503 `NOT_CONFIGURED` before any side effect; static 400 for signature failures.                                                                                                                                                                                                                                     |
| SEC-027-03 | Fixed (Task 4)                                                                                                                                                                                                                                                                                                        | All `uses:` pinned to commit SHAs; tests in `src/__tests__/AC-027-ci-supply-chain.test.ts`.                                                                                                                                                                                                                         |
| SEC-027-04 | Fixed (Task 4)                                                                                                                                                                                                                                                                                                        | `.github/workflows/ci-security.yml` added.                                                                                                                                                                                                                                                                          |
| SEC-027-05 | Fixed (Task 9)                                                                                                                                                                                                                                                                                                        | `vercel.json` now sets `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` and a conservative CSP (`frame-ancestors`, `base-uri`, `object-src`, `form-action`); regression test `src/__tests__/AC-027-security-headers.test.ts`. Live confirmation follows the next Vercel deploy. |
| SEC-027-06 | Deferred — wildcard CORS on public static files is Vercel platform behavior and exposes no credentialed or private data. Residual risk: none identified for current content. Owner/action: site owner to revisit only if non-public static assets are ever added. Follow-up: re-probe after any asset-hosting change. |

## Accepted Risks

- Per-lambda best-effort rate limiter and spoofable `x-forwarded-for` key (`src/domain/rateLimit.ts`). Accepted: the module documents that it raises the cost of casual spam but is not a distributed bound; a real bound needs a shared store or an edge WAF rule the project does not run. Impact is limited to booking spam, which creates no charge without Stripe payment and is bounded by calendar availability.
- No inbound user authentication, password or JWT surfaces. N/A: the product has no accounts, so the Authentication, Password Hashing and JWT controls do not apply.

## Open finding: session recording is opt-out, policy cites consent

Justified open finding for human/legal review. `src/content/privacy.ts` names consent (art. 6.1.a GDPR) as the legal basis for session recording, but the code records by default and the attendee opts out by emailing before the meeting. Recording behaviour was deliberately not changed (out of approved scope), and the policy text was not rewritten to claim opt-in because the code does not implement it. Resolution options: implement explicit opt-in, or change the stated basis and wording after legal review.
