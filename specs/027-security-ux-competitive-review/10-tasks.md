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
