# AC-027 Task 1 — Security review report

## AC-027-01 — Report covers every SECURITY.md control with evidence
Given the repository at the spec branch and `.standards/docs/SECURITY.md`
When `docs/security-review.md` is inspected
Then it has a `# Security Review: RexiAI` title, a `## Scope` section naming `src/`, `api/`, `scripts/`, `deploy/`, `.github/workflows/`, `.env.example`, and `.gitignore`
And `## Scope` states live deployed Vercel/VPS probing is in scope and lists the read-only live checks (HTTP security headers, CORS, CSRF, TLS, error leakage, webhook fail-closed)
And `## Scope` explicitly excludes load/DoS testing, exploitation, credential/secret-value inspection, and state-changing or destructive actions
And it records a `Review date:` in `YYYY-MM-DD` format
And `## Live Surface Probe` records each probed surface/URL/endpoint, probe date, read-only method/command, observed vs expected result, PASS/FAIL, evidence, and any skipped surface with reason
And `## Control Assessment` contains a `###` subsection for every control named in `.standards/docs/SECURITY.md` from Authentication through CI/CD Supply Chain, including all eight CI/CD Supply Chain sub-controls
And each control subsection contains a `Verdict:` value of `PASS`, `FAIL`, or `N/A`, a `Rationale:`, and an `Evidence:` entry naming at least one repo-relative path or the N/A surface reason.

## AC-027-02 — Findings, remediation status, and accepted risks recorded
Given `docs/security-review.md` has been written after Tasks 2-4 and Task 9 are implemented
When its `## Findings`, `## Remediation Map`, and `## Accepted Risks` sections are read
Then the table header is `| ID | Severity | SECURITY.md control | Evidence | Status |`
And it contains `SEC-027-01` for upstream error leakage in the five API handlers, marked fixed by Task 2
And it contains `SEC-027-02` for the unconfigured Stripe webhook secret returning 400 instead of failing closed, marked fixed by Task 3
And it contains `SEC-027-03` for mutable workflow references in `ci.yml` and `release.yml`, marked fixed by Task 4
And it contains `SEC-027-04` for the missing CodeQL/Trivy security workflow, marked fixed by Task 4
And every confirmed finding from the repository review or live surface probe appears in `## Findings` and in `## Remediation Map` with either a fix task or `Deferred — <justification, follow-up>`
And no confirmed finding is blank, pending, or left without a fix or justified deferral
And `## Accepted Risks` records the best-effort per-lambda rate limiter with spoofable `x-forwarded-for` in `src/domain/rateLimit.ts` and the N/A inbound auth/password/JWT surfaces
And the report contains no credential values such as `sk_live_...`, `whsec_...`, `ghp_...`, or a bearer-token literal.
