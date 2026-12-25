# 027-security-ux-competitive-review

> Spec pipeline archive. Original source: `specs/027-security-ux-competitive-review/` (deleted by this script).
> Archived: 2026-12-25

## Original ask

do a security review of this project and analyze the ux using any skill available comparing the competition of similar companies using worktree gi

## Tasks

# 027 — Security review and competitive UX analysis: tasks

Grounding: `.standards/docs/SECURITY.md` (control checklist); `src/` (landing,
booking, privacy/legal, i18n); `api/` (availability, bookings, recorded billing,
reschedule, Stripe webhook, config); `src/domain/` (validation, rate limit,
email HTML escaping, reschedule tokens, Microsoft Graph auth); `scripts/` and
`deploy/` (recording pipeline and deployment runbooks); `.github/workflows/`
(`ci.yml`, `release.yml`, `mutation.yml`); `.env.example` and `.gitignore`.
Current positioning is in `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`,
`index.html`, and `docs/changes/024-b2b-dlp-automation-rebrand.md`.

Design: `15-design.md` (UI surface: landing/UI UX improvements in Task 8).

Risk: standard

Stage 2 execution constraint: all Stage 2 work must happen in an isolated git
worktree checked out on branch `spec/027-security-ux-competitive-review`. Never
work on `main` or in the primary checkout; commit/push only the spec branch.

## Task 1 — Security review report grounded in SECURITY.md

Produce `docs/security-review.md` covering the repository's web, API, recording,
deployment, and CI surfaces against every control in
`.standards/docs/SECURITY.md`, plus live non-destructive read-only probing of the
deployed Vercel/VPS surfaces.

Acceptance criteria:
- File exists with title `# Security Review: RexiAI`, a `## Scope` section, and a
  `Review date: YYYY-MM-DD` line.
- `## Scope` names reviewed repository surfaces: `src/`, `api/`, `scripts/`,
  `deploy/`, `.github/workflows/`, `.env.example`, `.gitignore`; states that
  live deployed Vercel/VPS probing is in scope; lists the read-only live checks
  (HTTP security headers, CORS, CSRF, TLS, error leakage, webhook fail-closed);
  and explicitly excludes load/DoS testing, exploitation, credential/secret-value
  inspection, and any state-changing or destructive action.
- `## Live Surface Probe` records each probed surface/URL/endpoint, probe date,
  read-only method/command, observed result, expected result, PASS/FAIL, and
  evidence. A surface that cannot be reached is recorded as skipped with the
  reason; no load, DoS, fuzzing, or exploitation is performed.
- `## Control Assessment` contains one `###` subsection for each control:
  Authentication, Authorization, Data Encryption, Secrets Management, Input
  Validation, SSRF, CSRF, CORS, Password Hashing, JWT Validation Checklist,
  Upstream Error Responses Must Not Reach the Client, Escape User Data in
  Outbound HTML, Internal and Machine-Facing Endpoints Fail Closed,
  Vulnerability Scanning, Dependency Management, CI/CD Supply Chain.
- Every control subsection contains `- Verdict: PASS|FAIL|N/A`, `- Rationale:`,
  and `- Evidence:` with at least one repo-relative path (or a rationale naming
  the absence of that surface for N/A). Live probe evidence may be cited in the
  rationale/evidence for the matching control.
- CI/CD Supply Chain explicitly addresses each SECURITY.md sub-control: pwn
  requests, pin third-party Actions/reusable workflows, caller permissions,
  checksum-verified binaries, agent permission loading, untrusted model input,
  bounded automated-loop cost, and reusable-workflow inputs.
- `## Findings` uses the table header
  `| ID | Severity | SECURITY.md control | Evidence | Status |` and includes at
  least these findings:
  - `SEC-027-01` — upstream error text reaches clients from API handlers
    (`api/availability.ts`, `api/bookings/config.ts`,
    `api/bookings/checkout.ts`, `api/bookings/recorded-billing.ts`,
    `api/stripe-webhook.ts`), `Fixed (Task 2)`.
  - `SEC-027-02` — unconfigured `STRIPE_WEBHOOK_SECRET` is treated as a 400
    signature error instead of failing closed (`api/stripe-webhook.ts`),
    `Fixed (Task 3)`.
  - `SEC-027-03` — workflow Actions and the release reusable workflow use mutable
    refs (`.github/workflows/ci.yml`, `.github/workflows/release.yml`),
    `Fixed (Task 4)`.
  - `SEC-027-04` — no CodeQL/Trivy security scanning workflow exists under
    `.github/workflows/`, `Fixed (Task 4)`.
- Every confirmed finding from the repository review or the live surface probe is
  recorded in `## Findings` and mapped in a `## Remediation Map` section to
  either a fix task in this spec (`Fixed (Task N)`) or an explicit justified
  deferral (`Deferred — <justification, follow-up>`); no confirmed finding is left
  unfixed without a justified deferral.
- `## Accepted Risks` records the per-lambda best-effort rate limiter and
  spoofable `x-forwarded-for` key (`src/domain/rateLimit.ts`) and the absence of
  inbound user authentication/password/JWT surfaces, with why each is accepted
  or N/A.
- The report contains no credential values (no `sk_live_...`, `whsec_...`,
  `ghp_...`, or bearer-token literal).

## Task 2 — Static client error envelopes for API handlers

Stop leaking upstream error text to API clients. Keep full error detail in
server-side logs only, per SECURITY.md §Upstream Error Responses Must Not Reach
the Client.

Acceptance criteria:
- In `api/availability.ts`, `api/bookings/config.ts`,
  `api/bookings/checkout.ts`, `api/bookings/recorded-billing.ts`, and
  `api/stripe-webhook.ts`, no `res.status(...).json(...)` response body contains
  `errorText(...)`, `e.message`, or an upstream response string.
- Every caught failure in those handlers is logged server-side with the caught
  error detail (`console.error` or `console.warn` with a handler label); the
  client receives a static, non-empty `message` string.
- Existing response statuses and error codes are preserved:
  - availability/config failures: `500` + `CONFIG_ERROR`
  - checkout Stripe failure: `500` + `STRIPE_ERROR`
  - recorded-billing Stripe/free-hour failure: `500` + `STRIPE_ERROR`
  - webhook calendar failure: `500` + `GCAL_ERROR`
  - webhook operator-email failure: `500` + `EMAIL_ERROR`
  - webhook Stripe/free-hour failure: `500` + `STRIPE_ERROR`
  - webhook signature failure: `400` + `INVALID_SIGNATURE`
- `api/bookings/direct.ts` and `api/_lib/rescheduleErrors.ts` keep their static
  error envelopes unchanged.
- Tests inject an upstream error message containing a unique sentinel and assert
  the response body does not contain the sentinel while the server log does.

## Task 3 — Fail-closed Stripe webhook configuration and signature handling

Make the webhook refuse to run when its signing credential is not configured,
and keep signature failures static, per SECURITY.md §Internal and Machine-Facing
Endpoints Fail Closed.

Acceptance criteria:
- When `STRIPE_WEBHOOK_SECRET` is unset or blank, `api/stripe-webhook.ts`
  responds `503` with `{ error: { code: 'NOT_CONFIGURED', message: <static> } }`
  and performs no `constructEvent`, calendar, email, or Stripe side effect.
- When `STRIPE_WEBHOOK_SECRET` is configured and the `stripe-signature` header is
  missing, the handler returns `400` + `INVALID_SIGNATURE` with a static message
  and processes no event.
- When `STRIPE_WEBHOOK_SECRET` is configured and `constructEvent` rejects, the
  handler returns `400` + `INVALID_SIGNATURE` with a static message (never the
  thrown message), logs the cause server-side, and processes no event.
- A valid signed `checkout.session.completed` event still follows the existing
  booking/dedup path; existing webhook scenarios remain green.
- `api/bookings/recorded-billing.ts` keeps its fail-closed behavior: `503`
  `NOT_CONFIGURED` when `RECORDED_BILLING_TOKEN` is unset, `401` `UNAUTHORIZED`
  on wrong bearer, constant-time comparison, and auth before body parsing/Stripe.

## Task 4 — Pin CI references and wire security scanning

Remediate the CI/CD supply-chain and scanning gaps called out by SECURITY.md
§CI/CD Supply Chain and §Vulnerability Scanning.

Acceptance criteria:
- Every `uses:` reference in `.github/workflows/*.yml` is pinned to a full
  40-character lowercase hexadecimal commit SHA; no action or reusable workflow
  ref uses a mutable tag or branch (`@v7`, `@main`, `@master`, etc.).
- `actions/checkout` and `actions/setup-node` pins in `.github/workflows/ci.yml`
  use the same pinned SHAs already used by `.github/workflows/mutation.yml`, with
  version comments.
- `.github/workflows/release.yml` pins
  `RexiAI/my-engineering-standards/.github/workflows/ci-release.yml` to a full
  commit SHA with a version/traceability comment, keeping its existing
  permissions.
- Add `.github/workflows/ci-security.yml` triggered on `push` and `pull_request`
  to `main`, calling the pinned
  `RexiAI/my-engineering-standards/.github/workflows/ci-security.yml` reusable
  workflow; its permissions include at least `contents: read`, `actions: read`,
  and `security-events: write`, and it sets `codeql-languages:
  javascript-typescript`.
- Workflows keep least-privilege permissions, contain no `permissions: write-all`,
  and no workflow uses `pull_request_target`, `workflow_run`, or `issue_comment`
  triggers.
- Tests parse all workflow files and assert the pinning, permissions, trigger,
  and no-pwn-request rules.

## Task 5 — Positioning brief and scoped competitor set

Apply `.standards/skills/competitive-platform-analysis/SKILL.md` to scope
RexiAI's competitive UX landscape. Try Firecrawl first; if Firecrawl is
unavailable or has no credits, fall back to Google search via agy (Antigravity)
and record which source was used.

Deliverable: `docs/competitive-ux/01-positioning-and-competitor-set.md`.

Acceptance criteria:
- File has required sections: `## Positioning Brief`, `## Selection Criteria`,
  `## Candidate Scoring Matrix`, `## Scoped Competitor Set`, and
  `## Sources and Method`.
- Positioning Brief contains these exact labels:
  `Identity / aesthetic register:`, `Offer:`, `Target clients:`,
  `Differentiator:`, `Scoping consequence:`, `Strategic tension:`, and
  `Brand balance:`.
- The brief is grounded in the repo and names: RexiAI; Microsoft 365/Purview DLP;
  secure automation/ERP integration; Spanish B2B SMEs 25-250 employees;
  ex-Santander, BME, Verisure, and CISSP; NDA and RGPD art. 28; closed-scope
  diagnostic and implementation formats; 30-minute call and 48 h proposal.
- `Strategic tension:` names the two separate poles `Technical credibility` and
  `Commercial clarity`; `Brand balance:` records
  `60% technical credibility, 25% commercial clarity, 15% visual/editorial craft`.
- Selection Criteria covers size/model, niche/specialization, geography/market,
  pricing/engagement model, portfolio style, technical depth/craft maturity, and
  brand strength.
- Candidate Scoring Matrix has the columns `Candidate`, `Positioning stance`,
  `Specialization`, `Size band`, `Tier`, `Offer overlap (1-5)`,
  `Distinctiveness (1-5)`, `Commercial credibility (1-5)`,
  `Craft proximity (1-5)`, `Include?`, and `Sources`; it contains 10-18 named
  candidates with at least one `http` source URL per row.
- Scoped Competitor Set has subsections `### Direct`, `### Adjacent`, and
  `### Aspirational`, with 8-12 total profiled competitors. Every scoped
  competitor is listed in the scoring matrix, appears in exactly one tier, and
  has a bullet with `Sources:` followed by at least two distinct `http(s)` URLs.
- `Sources and Method` records `Research tool:` naming the source actually used
  (`Firecrawl`, or `Google search via agy (Antigravity)` when the documented
  fallback was used), records whether Firecrawl was attempted first and the
  fallback reason if applicable, records a `Research date: YYYY-MM-DD` line, the
  rule that every competitor attribute is verified against at least two sources
  with `asserted` vs `proven` distinctions, and cites
  `competitive-platform-analysis` as the method.
- `.gitignore` contains `.firecrawl/` so raw research scratch is never committed.

## Task 6 — Scored competitor profile cards and tension plot

Apply `.standards/skills/benchmark-methodology/SKILL.md` to the scoped set from
Task 5.

Deliverable: `docs/competitive-ux/02-benchmark-profiles.md`.

Acceptance criteria:
- File has required sections: `## Scoring Method`, `## Profile Cards`,
  `## Tension Plot Summary`, and `## RexiAI Self-Assessment`; it cites
  `benchmark-methodology`.
- `Scoring Method` lists all nine dimensions with weights: Positioning clarity &
  distinctiveness (18%), Brand voice / verbal distinctiveness (15%), Visual
  identity & site craft (15%), Service offer & packaging (12%), Evidence &
  credibility (12%), Enterprise-readiness / commercial maturity (10%), Thought
  leadership / content presence (8%), Pricing transparency & engagement model
  (5%), and Client's strategic tension (5%).
- The strategic-tension dimension explicitly says `Technical credibility` and
  `Commercial clarity` are scored separately and never averaged; the 1-5 rubric
  anchors are stated.
- One `### <Competitor name>` card exists for every competitor in Task 5's
  scoped set (8-12 cards, names matching exactly).
- Every card contains `Profile / Tier`, `One-liner`,
  `Model / size / geography`, `Notable clients / evidence` (with `proven` or
  `asserted` labels), a `Dimension scores` table with header
  `| Dimension | Score (1-5) | Justification | Source |`, rows for all eight
  dimensions plus separate `Technical credibility` and `Commercial clarity` rows,
  integer scores 1-5, non-empty justifications, and at least two distinct `http`
  source URLs in the card.
- Every card contains `Tension Plot` with both pole lines (`Technical
  credibility:` and `Commercial clarity:`) and a `Quadrant:` line, plus
  `Read for RexiAI` with `Strength to learn from`, `Weakness to exploit /
  white-space it exposes`, and `Threat to RexiAI`.
- `Tension Plot Summary` lists every competitor and RexiAI with both pole scores
  and quadrant.
- `RexiAI Self-Assessment` scores RexiAI on the same dimensions and tension
  poles, citing repo paths (`src/...`, `index.html`, etc.) as sources.
- No blended/composite total column is added to any profile or summary table.

## Task 7 — Decision-grade competitive UX report and current-site UX analysis

Apply `.standards/skills/competitive-report-structure/SKILL.md` to assemble the
final report comparing RexiAI's current UX against the scoped companies.

Deliverable: `docs/competitive-ux/03-competitive-report.md`.

Acceptance criteria:
- File has required sections: `## 1. Executive Summary`,
  `## 2. Market Landscape & Category Framing`, `## 3. Competitor Tiers`,
  `## 4. Benchmarking Matrix`, `## 5. Deep Dives`,
  `## 6. White-Space & Threats`, `## 7. Strategic Recommendations`,
  `## 8. Sources & Methodology Appendix`, `## 9. Current-Site UX Analysis`, and
  `## Trigger Questions for Team Alignment`.
- Executive Summary has 3-5 decision-first bullet takeaways and answers the
  three framework questions with the labels `Who do we compete with?`,
  `How do we compete?`, and `Where are our differentiators defensible?`.
- Market Landscape includes a 2×2 map and the tension plot using
  `Technical credibility` and `Commercial clarity`, places RexiAI and all
  profiled competitors, names the target quadrant, and identifies who occupies
  it.
- Competitor Tiers has `### Direct`, `### Adjacent`, and `### Aspirational`
  subsections matching Task 5's scoped set; no competitor is missing or
  duplicated across tiers.
- Benchmarking Matrix includes a row for every competitor plus RexiAI's
  self-assessment, columns for all eight dimensions plus separate
  `Technical credibility` and `Commercial clarity` columns, a heatmap legend,
  and no blended total column.
- Deep Dives contains 3-5 named competitors from the scoped set, each with
  `What they do`, `What RexiAI should learn`, and `What RexiAI should avoid`.
- White-Space & Threats explicitly confirms whether the target quadrant is open,
  names substitute threats (AI/no-code tools, in-house IT, generalist
  providers), and states at least one RexiAI own risk.
- Strategic Recommendations contains 3-5 prioritized moves, each with an
  `Impact`/`Effort` priority, a `Balance impact:` line tied to the
  `60% / 25% / 15%` brand balance, and an explicit flag when a move would shift
  that balance.
- Current-Site UX Analysis cites at least five repository paths from
  `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`, `src/components/Hero.tsx`,
  `src/components/BookingWidget.tsx`, `src/components/BookingSection.tsx`,
  `src/components/Faq.tsx`, `src/components/Pricing.tsx`,
  `src/components/Proof.tsx`, `index.html`, and `src/pages/`; it covers landing
  hierarchy, offer/pricing clarity, proof/FAQ, booking flow, language/legal
  surfaces, and includes at least five findings with `Evidence:` and
  `Recommendation:` lines.
- Sources & Methodology Appendix includes the dimensions/weights, scoped tier
  list, per-competitor source links, verification notes distinguishing `asserted`
  vs `proven`, and references `competitive-platform-analysis`,
  `benchmark-methodology`, `competitive-report-structure`, and the research
  source recorded in Task 5 (`Firecrawl` or the documented `Google search via
  agy (Antigravity)` fallback).
- Trigger Questions contains five questions covering target-quadrant openness,
  sharpest 12-month threat, brand balance, which trailing dimension to close vs
  concede, and the one move that widens distinctiveness without costing
  credibility.

## Task 8 — Implement landing/UI UX improvements from the competitive report

Apply the prioritized UX recommendations derived from
`docs/competitive-ux/03-competitive-report.md` to the RexiAI landing and
supporting UI, following `15-design.md`. Preserve the existing React + Vite +
plain CSS architecture and existing design tokens.

Deliverable: updated landing/UI under `src/` plus
`docs/competitive-ux/04-ux-implementation.md`.

Acceptance criteria:
- `docs/competitive-ux/04-ux-implementation.md` lists every Task 7 strategic
  recommendation and every Current-Site UX Analysis finding, each marked
  `Implemented` (with changed repo-relative paths and test IDs) or
  `Deferred — <justification>`; every Priority 1 recommendation is implemented.
- UI changes implement the report's landing/UI improvements: hero hierarchy and
  primary/secondary CTA clarity, offer/pricing presentation, proof/evidence and
  FAQ scannability, booking-flow clarity, language/legal surfaces, and
  accessibility/responsiveness where the report recommends changes.
- All changes follow `15-design.md`: existing tokens from `src/index.css`, no new
  palette or runtime dependency, no inline `style=` attributes, responsive
  320-1440 px with no horizontal overflow, `>= 44px` touch targets, visible
  `:focus-visible`, `prefers-reduced-motion` respected, and semantic headings.
- ES/EN locale parity is preserved (`src/i18n/locales/es.ts`,
  `src/i18n/locales/en.ts`), no legacy SMB terms, no em/en dashes in UI copy, and
  no public currency figures introduced.
- Existing functional flows remain intact: primary CTA to `#booking`, nav and
  language switcher, booking widget/result views, legal/privacy links, and
  existing i18n/document-head behavior.
- Vitest/RTL acceptance tests cover the changed UI behavior and preserve the
  existing suite green; no backend API contract changes.
- `docs/competitive-ux/03-competitive-report.md` and Task 8's implementation doc
  cross-reference each other so every recommendation is traceable.

## Task 9 — Close out every confirmed security finding (fix or justified deferral)

Ensure every finding confirmed by Task 1's repository review and live surface
probe is either fixed in this spec or explicitly, justifiedly deferred.

Acceptance criteria:
- `docs/security-review.md` has no confirmed finding with a blank, pending, or
  unaddressed status; every row in `## Findings` has a matching entry in
  `## Remediation Map`.
- Every confirmed finding not covered by Tasks 2-4 that can be remediated in the
  repository is fixed in this spec with a regression test, and its report status
  records the fixing task.
- Every confirmed finding that cannot be fixed in-repo (for example, external
  Vercel/VPS console configuration or owner-only credentials) is recorded as
  `Deferred — <justification>` with the residual risk, required owner/action,
  and follow-up reference.
- Every live-probe FAIL maps to a finding ID and either a fix task or a justified
  deferral.
- New fixes preserve existing behavior and pass the security/acceptance tests;
  the report contains no credential values.

## Resolved decisions

1. `worktree gi` means git worktree: all Stage 2 work must happen in an
   isolated git worktree on branch `spec/027-security-ux-competitive-review`;
   never work on `main` or the primary checkout.
2. Security scope = BOTH repository review AND live non-destructive read-only
   probing of deployed Vercel/VPS surfaces (headers, CORS, CSRF, TLS, error
   leakage, webhook fail-closed). No load/DoS, no exploitation, no destructive
   actions, no secret-value inspection.
3. Confirmed security findings must be fixed too, not only Tasks 2-4: every
   confirmed finding gets a fix task (Task 2, 3, 4, or 9) or an explicit
   justified deferral recorded in the report.
4. Competitor scope default accepted: Spanish and remote-Spanish-language B2B
   SMEs (25-250 employees) buying Microsoft 365/Purview DLP plus secure
   automation, with adjacent managed IT/MSSPs and aspirational DLP boutiques.
5. Strategic tension `Technical credibility × Commercial clarity` and brand
   balance `60% technical credibility, 25% commercial clarity, 15%
   visual/editorial craft` accepted.
6. English deliverables at `docs/security-review.md` and
   `docs/competitive-ux/*.md` accepted.
7. Research source: try Firecrawl first; if unavailable or out of credits, fall
   back to Google search via agy (Antigravity). Record which source was used in
   `Sources and Method` / `Sources & Methodology Appendix`.
8. UX must also be fixed: implement landing/UI improvements derived from the
   competitive report (Task 8); `15-design.md` is required and the former
   `Design: skipped` line is removed.

## Open questions

None — all previously open questions were resolved by the human answers above.

## Acceptance scenarios

## AC-027-01 — Report covers every SECURITY.md control with evidence
## AC-027-02 — Findings, remediation status, and accepted risks recorded
## AC-027-03 — Availability and config failures return static messages
## AC-027-04 — Checkout and recorded-billing failures return static messages
## AC-027-05 — Stripe webhook failures return static messages and log causes
## AC-027-06 — Missing webhook secret fails closed with 503
## AC-027-07 — Missing or invalid signature is rejected without processing
## AC-027-08 — Valid events and recorded-billing fail-closed behavior remain intact
## AC-027-09 — Every workflow action and reusable workflow reference is SHA-pinned
## AC-027-10 — Workflow triggers and permissions satisfy SECURITY.md
## AC-027-11 — Security scanning workflow is wired
## AC-027-12 — Positioning brief grounded in repository facts
## AC-027-13 — Candidate scoring and scoped tiered set follow competitive-platform-analysis
## AC-027-14 — Sources, method, research source, and Firecrawl scratch handling recorded
## AC-027-15 — Scoring method lists all nine dimensions and separate tension poles
## AC-027-16 — One evidence-backed profile card per scoped competitor
## AC-027-17 — RexiAI self-assessment and tension plot summary present
## AC-027-18 — Report contains all required sections and decision framework
## AC-027-19 — Landscape, tiers, and benchmarking matrix include RexiAI and all competitors
## AC-027-20 — Deep dives, white-space, recommendations, and trigger questions
## AC-027-21 — Current-site UX analysis cites repository evidence
## AC-027-22 — UX report recommendations are traced to implementation or justified deferral
## AC-027-23 — UI changes follow 15-design.md and existing design tokens
## AC-027-24 — UX changes preserve locale parity, copy invariants, and functional flows
## AC-027-25 — Every confirmed finding is fixed or explicitly justified-deferred
## AC-027-26 — Additional in-repo fixes carry regression tests
## AC-027-27 — Live-probe failures are mapped and closed

## Verification

# Verification: 027-security-ux-competitive-review

## Evidence: scenario traceability

command: .standards/scripts/check-scenario-traceability.sh --spec 027-security-ux-competitive-review
exit: 0
at: 2026-12-21T17:38:16Z

Scenario IDs found: 27 live, 394 archived

PASS AC-027-01 — traced to a test
PASS AC-027-02 — traced to a test
PASS AC-027-03 — traced to a test
PASS AC-027-04 — traced to a test
PASS AC-027-05 — traced to a test
PASS AC-027-06 — traced to a test
PASS AC-027-07 — traced to a test
PASS AC-027-08 — traced to a test
PASS AC-027-09 — traced to a test
PASS AC-027-10 — traced to a test
PASS AC-027-11 — traced to a test
PASS AC-027-12 — traced to a test
PASS AC-027-13 — traced to a test
PASS AC-027-14 — traced to a test
PASS AC-027-15 — traced to a test
PASS AC-027-16 — traced to a test
PASS AC-027-17 — traced to a test
PASS AC-027-18 — traced to a test
PASS AC-027-19 — traced to a test
PASS AC-027-20 — traced to a test
PASS AC-027-21 — traced to a test
PASS AC-027-22 — traced to a test
PASS AC-027-23 — traced to a test
PASS AC-027-24 — traced to a test
PASS AC-027-25 — traced to a test
PASS AC-027-26 — traced to a test
PASS AC-027-27 — traced to a test


✔ Scenario traceability check: every scenario traced, every reference resolves.

## Evidence: full test suite

command: npm test 2>&1 | grep -E 'Test Files|Tests '
exit: 0
at: 2026-12-21T17:38:17Z

 Test Files  137 passed (137)
      Tests  892 passed | 1 skipped (893)

## Evidence: complexity gate

command: npx eslint src api 2>&1 | tail -4
exit: 0
at: 2026-12-21T17:38:40Z


✖ 14 problems (0 errors, 14 warnings)
  0 errors and 1 warning potentially fixable with the `--fix` option.

## Evidence: design-principles gate

command: bash .standards/scripts/check-code-principles.sh 2>&1 | grep -a -E 'FAIL|✘|✔' 
exit: 0
at: 2026-12-21T17:38:45Z

FAIL Method body >20 lines (node): ./src/pages/LegalNotice.tsx:11:62:LegalNotice:KISS_LINES=44
FAIL Method body >20 lines (node): ./src/pages/Privacy.tsx:11:53:SectionView:KISS_LINES=43
FAIL Method body >20 lines (node): ./src/pages/Privacy.tsx:55:90:Privacy:KISS_LINES=29
FAIL Method body >20 lines (node): ./src/components/Pricing.tsx:3:39:Pricing:KISS_LINES=23
FAIL Method body >20 lines (node): ./src/components/booking/hooks/useBookingFields.ts:7:26:useBookingFields:KISS_LINES=21
FAIL Method body >20 lines (node): ./api/stripe-webhook.ts:153:175:getRawBookingFields:KISS_LINES=24
FAIL Method body >20 lines (node): ./api/bookings/checkout.ts:41:66:buildSessionParams:KISS_LINES=27
FAIL Method body >20 lines (node): ./api/bookings/recorded-billing.ts:220:242:?:KISS_LINES=24
FAIL SRP: god file (node) — ./src/content/privacy.ts: 391 lines, 0 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./src/domain/availability.ts: 393 lines, 8 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./src/domain/emailDirect.ts: 350 lines, 0 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./src/domain/graphEventProperties.ts: 160 lines, 2 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./src/domain/email.ts: 363 lines, 3 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./src/domain/microsoftGraph.ts: 389 lines, 9 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./src/domain/calendar.ts: 151 lines, 1 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./src/domain/rescheduleEmail.ts: 185 lines, 1 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./src/i18n/locales/es.ts: 290 lines, 0 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./src/i18n/locales/en.ts: 294 lines, 0 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./src/components/booking/BookingLayout.tsx: 191 lines, 2 methods, 1 components (TSX threshold: 150 lines / 8 components; general: 150 lines / 15 methods) — split by responsibility
FAIL SRP: god file (node) — ./src/components/booking/hooks/useBookingSubmit.ts: 151 lines, 2 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./api/stripe-webhook.ts: 642 lines, 8 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./api/_lib/bookingsValidation.ts: 238 lines, 6 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./api/_lib/rescheduleSubmit.ts: 266 lines, 0 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./api/bookings/direct.ts: 168 lines, 0 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: god file (node) — ./api/bookings/recorded-billing.ts: 381 lines, 5 methods (threshold: 150 lines / 15 methods — split by responsibility)
FAIL SRP: stylesheet exceeds max file size (css) — ./src/App.css: 976 lines (threshold: 200 lines — split stylesheet)
FAIL SRP: stylesheet exceeds max file size (css) — ./src/components/BookingWidget.css: 241 lines (threshold: 200 lines — split stylesheet)
FAIL LSP: 4 instanceof checks in one file (node) — ./src/domain/time.ts (suggests broken substitutability or type dispatch)
FAIL Naming: more than three parameters (moveOrFail) (./api/_lib/rescheduleSubmit.ts:212)
FAIL Naming: more than three parameters (completeMove) (./api/_lib/rescheduleSubmit.ts:254)
FAIL Naming: more than three parameters (filterSlotsByBusy) (./api/availability.ts:93)
FAIL Naming: more than three parameters (reserve) (./api/bookings.ts:86)
FAIL Naming: more than three parameters (reserve) (./api/bookings.ts:119)
FAIL Naming: more than three parameters (createCalendarSideEffect) (./api/bookings/direct.ts:152)
FAIL Naming: more than three parameters (failStatic) (./api/bookings/direct.ts:154)
FAIL Naming: more than three parameters (failStatic) (./api/bookings/direct.ts:163)
FAIL Naming: more than three parameters (handlePaidCheckout) (./api/bookings/recorded-billing.ts:346)
FAIL Naming: more than three parameters (handleCheckoutResult) (./api/bookings/recorded-billing.ts:380)
FAIL Naming: more than three parameters (handleBookingResponse) (./src/components/booking/hooks/useBookingSubmit.ts:108)
FAIL Naming: more than three parameters (postResendEmail) (./src/domain/email.ts:163)
FAIL Naming: more than three parameters (clientModel) (./src/domain/emailDirect.ts:344)
✘ Design-principles check: 41 FAIL(s), 144 WARN(s).

## Evidence: scenario-to-behavior spot check

command: npx vitest run src/__tests__/AC-027 2>&1 | grep -E 'Test Files|Tests '
exit: 0
at: 2026-12-21T17:38:50Z

 Test Files  5 passed (5)
      Tests  28 passed (28)

## Findings

Design-principles gate: 41 FAIL / 144 WARN are a pre-existing whole-tree baseline. The identical count reproduces with this round's changes stashed, and the FAILs sit in files outside this spec's scope (privacy, availability, email, locales, stripe-webhook structure). Not fixed here: refactoring them is out of scope for spec 027 and must be a follow-up spec. No gate threshold was changed.

Verdict: FAIL (principles gate, pre-existing baseline); all other checks PASS.

## Re-verification 2026-12-24
- `npm test`: 138 files passed, 900 passed | 1 skipped (exit 0)
- `check-scenario-traceability.sh 027-security-ux-competitive-review`: exit 0
- `check-code-principles.sh -BaseRef main`: exit 0 (0 FAIL, 43 WARN)
- `check-audit-trail.sh 027-security-ux-competitive-review`: exit 0
- No missing work found; no code changes. Verdict: PASS (mutation block remains script-owned, exit 3 recorded).

## Builder re-verification 2026-12-24T20:05:10Z
All tasks checked against 20-acceptance/; only the privacy.ts SRP growth was missing a fix. npm test green (902 passed, 1 skipped); check-code-principles.sh -BaseRef main 0 FAIL; secrets and traceability exit 0.

## Builder re-verification 2026-12-25T10:03:20Z
All 20-acceptance/ files checked; nothing missing, no code changed. npm test 1036 passed | 1 skipped; traceability, audit-trail, secrets (exit 0), principles -BaseRef main (0 FAIL) green. Verdict: PASS (mutation evidence is script-owned).

## Re-verification 2026-12-25 (builder)

- npm test: exit 0, 142 files, 1036 passed | 1 skipped.
- check-scenario-traceability.sh --spec: exit 0 (all scenarios traced).
- check-code-principles.sh -BaseRef main: exit 0, 0 FAIL, 44 WARN.
- check-no-hardcoded-secrets.sh: exit 0. check-audit-trail.sh: exit 0.
- Mutation (script-written, 30-report.md): PASS 94.4% vs threshold 80.
- Verdict: PASS. No code changes needed.

## Quality gates

# Report: 027-security-ux-competitive-review

## Evidence: final test status

command: npm test 2>&1 | grep -E 'Test Files|Tests '
exit: 0
at: 2026-12-21T17:38:52Z

 Test Files  137 passed (137)
      Tests  892 passed | 1 skipped (893)

## Gate results

- tests: PASS
- traceability: PASS (fixed round 1: AC IDs added to test titles; UX test renamed to .test.ts so the scanner sees it)
- complexity-and-principles: PASS (0 FAIL after Task 10 god-file split)
- audit-trail: PASS once this file and 25-verification.md exist

## Remediation record

Phase 1 round 1: traceability fixed. Principles gate not remediable within spec scope (baseline defect).

## Task 10 — Behavior-preserving god-file split (human-approved scope extension)

The complexity-and-principles gate (`check-code-principles.sh -BaseRef main`) failed on 5 pre-existing god files this spec touched. Split with no behavior change:

- `src/i18n/locales/es.ts`, `en.ts` -> 9-10 line composers over `locales/{es,en}/{landing,content,flow}.ts` (key order unchanged; `en` keeps the `Dictionary` type via `Pick`).
- `api/stripe-webhook.ts` (642 -> 92 lines) -> `api/_lib/webhook/{messages,state,signature,bookingData,emails,freeHour,calendarOps,bookingFlow}.ts`. `_resetEmailSent` still exported from the handler.
- `api/bookings/recorded-billing.ts` (381 -> 26 lines) -> `api/_lib/recordedBilling/{messages,auth,body,guards,session,responses}.ts`.
- `src/App.css` (976 lines) -> 8 sheets under `src/styles/` (each <200 lines), pulled in by `@import` from `App.css` in original order.
- Vercel routing: every new API module lives under `api/_lib/` (underscore-prefixed, not exposed as a route, same as existing helpers); `api/` top-level route files are unchanged.
- Tests: no assertions changed. Source-text tests (`AC-024-metadata-locale`, `landing-harness` `repoFile('src/App.css')`, `AC-027-ux-implementation`) now read the composed locale/stylesheet set. Existing AC-006/008/015/017/018/027 webhook and recorded-billing suites serve as the characterization coverage.

Evidence: `npm test` -> 137 files passed, 892 passed | 1 skipped; `tsc` (app + node) clean; `bash .standards/scripts/check-code-principles.sh -BaseRef main` -> 0 FAIL, 43 WARN; `vite build` succeeds.

## Re-verification 2026-12-24

npm test: 138 files, 900 passed | 1 skipped (exit 0). traceability exit 0. complexity-and-principles (-BaseRef main) exit 0, 0 FAIL/43 WARN. audit-trail exit 0. Remediation: none this run.

### Superseded mutation attempt (attempt history, human-authorised archive 2026-12-25)

command: /home/dbueno/projects/rexiAI-wt-027/.standards/scripts/run-mutation.sh --tier production --risk standard --evidence specs/027-security-ux-competitive-review/30-report.md
exit: 3
at: 2026-12-21T20:53:53Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: superseded-fail

### Superseded mutation attempt (attempt history, human-authorised archive 2026-12-25)

command: /home/dbueno/projects/rexiAI-wt-027/.standards/scripts/run-mutation.sh --tier production --risk high --evidence specs/027-security-ux-competitive-review/30-report.md
exit: 3
at: 2026-12-24T20:00:55Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: superseded-fail

## Task 10 (human-approved scope addition, CMO P0): privacy policy accuracy

- Policy ES and EN now disclose Vercel Web Analytics (cookieless, aggregated, processor Vercel Inc., purpose, legitimate interest); stale header comment fixed.
- Test: src/__tests__/AC-027-privacy-analytics-disclosure.test.ts.
- Recording opt-out vs consent mismatch: code is not opt-in, behaviour unchanged; recorded as open finding in docs/security-review.md.

## Remediation record (builder re-run 2026-12-24T20:05:10Z)
- Phase 1, attempt 1: complexity-and-principles (-BaseRef main) FAIL — src/content/privacy.ts grew 4 lines (god file). Fixed by moving analytics paragraphs to src/content/analyticsDisclosure.ts; gate now 0 FAIL.
- Stale .stryker-tmp sandbox broke AC-005-39; removed (gitignored artifact). 
- npm test: 139 files passed, 902 passed | 1 skipped.
- secrets gate exit 0; traceability exit 0.
- Mutation block above (exit 3, n/a score) is from scripts/run-mutation.sh and not edited.

### Superseded mutation attempt (attempt history, human-authorised archive 2026-12-25)

command: /home/dbueno/projects/rexiAI-wt-027/.standards/scripts/run-mutation.sh --tier production --risk high --evidence specs/027-security-ux-competitive-review/30-report.md
exit: 3
at: 2026-12-24T20:14:54Z
score_covered: 66.4
score_including_no_coverage: 56.4
threshold: 80
verdict: superseded-fail

## Builder re-verification 2026-12-25T10:03:20Z
- npm test: 142 files, 1036 passed | 1 skipped (exit 0).
- traceability exit 0; audit-trail exit 0; secrets exit 0.
- complexity-and-principles (-BaseRef main): exit 0, 0 FAIL, 44 WARN.
- Remediation: none (no code changes). Mutation: script-owned blocks above untouched; the user-reported targeted pass (94.4%) is not recorded here because only scripts/run-mutation.sh --evidence may write it.

## Mutation testing

command: /home/dbueno/projects/rexiAI-wt-027/.standards/scripts/run-mutation.sh --tier production --risk high --evidence specs/027-security-ux-competitive-review/30-report.md
exit: 0
at: 2026-12-25T10:05:22Z
score_covered: 94.4
score_including_no_coverage: 94.4
threshold: 80
verdict: PASS

## Mutation testing

command: /home/dbueno/projects/rexiAI-wt-027/.standards/scripts/run-mutation.sh --tier production --risk high --evidence specs/027-security-ux-competitive-review/30-report.md
exit: 0
at: 2026-12-25T10:10:52Z
score_covered: 94.4
score_including_no_coverage: 94.4
threshold: 80
verdict: PASS

## Remediation: Phase 2 round 3/3
- Failing check: ci / Unit Tests. Cause: `AC-027-competitive-docs.test.ts` asserted on unformatted markdown tables; Prettier-padded tables broke 3 tests (AC-027-12, AC-027-15..17, AC-027-22).
- Fix: test now normalizes table padding when reading docs (no gate config changed). `npm test`: 1036 passed, 1 skipped.

## 15-design.md

# Design Spec: 027-security-ux-competitive-review

## Design Read
A senior B2B cybersecurity consultancy landing page that lets a skeptical Spanish IT director or CEO verify credibility, understand the closed-scope offer, and book a 30-minute technical call in one scan, feeling calm engineering authority rather than startup marketing.

## Dial Values
- DESIGN_VARIANCE: 4 — keep the familiar B2B consultancy order and controls (Jakob's Law), but use Swiss-technical editorial composition and clearer hierarchy so it does not read as a generic template.
- MOTION_INTENSITY: 2 — trust-critical B2B buyers need calm, predictable interaction: only focus, hover, disclosure, and short state transitions; no decorative animation or scroll effects.
- VISUAL_DENSITY: 4 — show enough proof and offer detail to be credible in one viewport, while keeping prose measure readable and section spacing generous.

## Design System / Foundation
Existing React + Vite + plain CSS landing architecture with the locked light-theme token system in `src/index.css` and `src/App.css`. Swiss-technical B2B editorial aesthetic: high-contrast typography, restrained steel-navy accent, structured cards, and native disclosure controls. No UI framework or new runtime dependency.

## Global Tokens
- Font: Geist (`--font-sans`) for body and headings, Geist Mono (`--font-mono`) for eyebrows, labels, figures, and metadata; weights 400/500/600/700.
- Accent color: deep steel navy `#0f3d5e` (`--color-accent`), hover `#0a2a42` (`--color-accent-hover`), tint `#f0f5f9`, border `#c9dae7`.
- Neutral base: slate/zinc ink and surface scale (`#0f172a` ink-900 through `#f8fafc` surface-50, `#ffffff` page).
- Corner-radius system: soft `8px` (`--radius-md`) for controls and cards, `6px` (`--radius-sm`) for badges, `12px` (`--radius-lg`) for large cards; no pill buttons.
- Theme: light locked (existing tokens; no inverted dark sections).
- Icon library: Tabler inline SVG subset (1.5px stroke, 16/20px, `aria-hidden` when decorative); no npm icon dependency.

## Design Laws

| Task | Law | Applies to | Concrete consequence | How a reviewer checks it |
|---|---|---|---|---|
| 8 | Fitts's | hero CTAs, nav, pricing CTAs, FAQ summaries, booking controls | Interactive controls have `min-height: 44px` (primary/secondary CTAs, buttons, summaries); primary CTA is the largest/strongest target and sits with at least `16px` gap from secondary actions | measure computed target boxes in RTL/Playwright at 320/768/1440px |
| 8 | Hick's | hero decision point, each section's CTA, pricing, FAQ | Hero shows at most 2 CTAs with one primary; each section has one primary action; pricing presents only 2 formats; FAQ uses progressive disclosure via native `<details>` | count rendered CTAs/links per section and inspect DOM/visual hierarchy |
| 8 | Miller's | proof pillars, services capabilities, FAQ, nav | Group content into at most 3 proof pillars, 2 capability cards, 5 FAQ items, 4 nav links; split long section copy into short labeled blocks | count rendered items per group and inspect prose measure (`45-75ch`) |
| 8 | Jakob's | whole page, nav, forms, disclosures | Keep the familiar B2B sequence (hero → proof → services → pricing → about → booking → FAQ → contact), standard links/buttons, native `<details>` FAQ, sticky nav, and visible language switcher | compare section order and controls to established landing patterns; keyboard smoke test |
| 8 | Doherty | booking submit, availability, language switch | Any action affected by a network call shows a visible pending/progress or disabled state immediately; state changes target under `400ms` perceived response with skeletons/pending labels where a round-trip exceeds it | throttle network, trigger submit/language switch, observe pending state within 400ms |
| 8 | Tesler's | booking flow and B2B qualification | The system absorbs complexity: 3-step booking flow, pre-booking qualification guidance, inline helper/error text, and only essential fields remain visible; the user does not configure system internals | walk the booking flow and count required fields/decisions and helper/error coverage |
| 8 | Gestalt (Proximity, Common Region, Prägnanz) | hero proof, pricing cards, proof pillars, FAQ | Related evidence/CTA live in the same region with consistent spacing tokens; the 2 pricing formats are distinct cards; headings visibly bind their sections | inspect spacing within vs between groups and card boundaries in the built UI |
| 8 | Von Restorff | primary CTA and featured pricing card | Exactly one accent-filled primary CTA per view/section, and one featured pricing card with accent border/tint; secondary actions are outline/neutral | count accent-filled controls per section and compare visual weight |
| 8 | Serial Position | section order, proof list, closing CTA | Hero leads with value proposition and primary CTA; credentials appear as supporting proof; strongest proof pillar anchors the first/last position in the 3-pillar list; the page closes with the single contact/booking action | inspect rendered section order and list order in DOM/screenshot |
| 8 | Peak-End | booking result/confirmation and final contact section | Confirmation/result state is clear, calm, and states the next step; the final contact section ends on one clear ask without dead-end links | complete a booking/result smoke flow and inspect the final viewport/contact region |
| 8 | Aesthetic-Usability | all landing surfaces | Use only existing tokens, consistent spacing scale, WCAG AA contrast, no clutter; fix any usability defect before cosmetic polish | inspect CSS token usage, contrast checks, and section screenshots |

**Deliberate violations** (reason + compensating control):
- None — no core law is deliberately violated.

**Judged inapplicable for this spec** (so omissions are visible):
- Parkinson's Law — no time-boxed task or scarcity countdown exists on this page.
- Flow — the landing is a scan-and-book surface, not a continuous immersive task.
- Choice Overload — Hick's Law already governs the small choice set; no separate overload surface exists.

## Per-Task Directives

### Task 8: Implement landing/UI UX improvements from the competitive report
- Layout: Swiss-technical single-column editorial layout with the existing `1120px` max-width; preserve section order and responsive stacking; hero follows eyebrow → H1 → subtext → CTA row → proof strip; pricing/services use 1-column mobile and 2-column desktop grids; FAQ uses native `<details>`.
- Components: reuse existing `Hero`, `Proof`, `Services`, `Pricing`, `About`, `BookingSection`, `Faq`, `ContactSection`, `Nav`, `Footer`, `LanguageSwitcher`; no new UI framework or icon package; inline Tabler SVG subset only where it improves scan.
- Typography: keep existing fluid hero `clamp(...)`, section-title and mono-label hierarchy; limit prose to `65ch` (readable `45-75ch`); keep body `16px` minimum and line-height ~1.6; no new webfont files.
- Color and tokens: use only `src/index.css` tokens; text contrast `>= 4.5:1` for normal text and `>= 3:1` for large text/controls; primary CTA `--color-accent` with white text; focus ring `2px solid var(--color-accent)` with `outline-offset: 2px`.
- Motion: static by default; only short opacity/transform/color transitions (`<= 200ms`); all motion gated by `prefers-reduced-motion: reduce`; no parallax, scroll-jacking, auto-carousel, or looping animation.
- A11y: WCAG 2.1 AA, semantic landmarks/heading order, skip link, keyboard reachability, accessible names, visible focus, language switch updates document language, `>= 44px` touch targets, no horizontal overflow from `320px` to `1440px`.
- Anti-patterns to avoid: dark-mode inversion mid-page, neon/gradient/glow SaaS styling, 3D/blob illustrations, multiple competing accent CTAs, generic AI marketing copy, badge/logo wall clutter, carousels, a modal gate before booking, inline `style=` attributes, new palette colors, new runtime dependencies.
- Watch items (Coder must check): run existing Vitest/RTL and formatting/lint gates; preserve ES/EN locale parity, no em-dash/en-dash or public currency figures; keep existing AC-019/020/024/025/026 behavior green; do not break booking/result/legal routes; keep `docs/competitive-ux/04-ux-implementation.md` traceable to `03-competitive-report.md`.

## Out-of-scope tasks
Tasks 1-7 and 9 have no frontend surface: security review and live probing, API security remediation, Stripe webhook fail-closed handling, CI/CD pinning and scanning, competitive research/benchmark/report analysis, and security finding closure. Task 8 is the only frontend task.

## 40-deploy.md

# Deploy evidence

Deploy URL: https://www.rexi-ai.com
Build status: pass
Health check: pass (HTTP 200)
E2E: pass
Verdict: PASS
Checked at: 2026-12-25T10:25:10Z

## E2E evidence (tests/e2e/landing.e2e.ts, AC-020-23..27)

- Production https://www.rexi-ai.com (merge commit 7184ca9, Vercel production deployment 8841483394 state success): exit 0, `AC-020-23…27 PASSED` at 2026-12-25T10:24:36Z. Security headers observed live: CSP `frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self' https://checkout.stripe.com`, HSTS `max-age=63072000`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`.
- Preview https://rexi-17imy2di2-danielbueno76-4270s-projects.vercel.app (PR head cbf317a, behind Vercel Deployment Protection): exit 0, `AC-020-23…27 PASSED` at 2026-12-25T10:25:04Z, reached with `?x-vercel-protection-bypass=<VERCEL_AUTOMATION_BYPASS_SECRET>&x-vercel-set-bypass-cookie=true`. With `x-vercel-set-bypass-cookie=samesitenone` the headless Chrome journey times out waiting for the hero (root cause of the earlier failed attempt); without a bypass the preview answers 302 to Vercel SSO.
- Stage 5c note: run manually after the Phase 2 budget stop; the pipeline's verify-production-deploy.sh has no Deployment Protection bypass support (follow-up spec for .standards).
