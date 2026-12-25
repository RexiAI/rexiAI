# AC-027 Task 9 — Confirmed security findings closed out

## AC-027-25 — Every confirmed finding is fixed or explicitly justified-deferred
Given `docs/security-review.md` after Task 1 repository review and live surface probing
When its `## Findings` table and `## Remediation Map` are read
Then every confirmed finding has a non-empty status of `Fixed (Task N)` or `Deferred — <justification, follow-up>`
And every finding ID appears in `## Remediation Map` with the matching fix task or deferral record
And no confirmed finding is blank, pending, or unaddressed
And every deferral records the residual risk, the required owner/action, and a follow-up reference.

## AC-027-26 — Additional in-repo fixes carry regression tests
Given a confirmed finding outside Tasks 2-4 that can be fixed in the repository
When the fix is applied under Task 9
Then the code fix is covered by a regression test in the existing Vitest/acceptance suite
And the finding's status in `docs/security-review.md` names the fixing task
And the full existing test suite remains green.

## AC-027-27 — Live-probe failures are mapped and closed
Given `## Live Surface Probe` reports a FAIL for a deployed Vercel/VPS surface
When `## Findings` and `## Remediation Map` are inspected
Then the failure maps to a finding ID
And that finding is either fixed in this spec or explicitly justified-deferred with residual risk and follow-up
And no load/DoS, exploitation, credential-value inspection, or destructive probe action was performed.
