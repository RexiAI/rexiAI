# AC-027 Task 4 — CI/CD supply-chain pinning and security scanning

## AC-027-09 — Every workflow action and reusable workflow reference is SHA-pinned
Given all files under `.github/workflows/`
When their `uses:` lines are parsed
Then every action or reusable workflow reference ends with `@` followed by exactly 40 lowercase hexadecimal characters
And no reference ends with a mutable tag or branch such as `@v7`, `@v4`, `@v6`, `@main`, or `@master`
And `.github/workflows/ci.yml` uses the same pinned `actions/checkout` and `actions/setup-node` SHAs already used by `.github/workflows/mutation.yml`, each with a version comment
And `.github/workflows/release.yml` pins `RexiAI/my-engineering-standards/.github/workflows/ci-release.yml` to a full commit SHA while keeping its existing permissions.

## AC-027-10 — Workflow triggers and permissions satisfy SECURITY.md
Given all files under `.github/workflows/`
When their triggers and permissions are inspected
Then no workflow uses `pull_request_target`, `workflow_run`, or `issue_comment`
And no workflow declares `permissions: write-all`
And the existing workflow permissions remain least-privilege for their jobs.

## AC-027-11 — Security scanning workflow is wired
Given `.github/workflows/ci-security.yml`
When the workflow file is parsed
Then it triggers on `push` and `pull_request` for `main`
And it calls the reusable workflow `RexiAI/my-engineering-standards/.github/workflows/ci-security.yml` pinned to a 40-character commit SHA
And its permissions include `contents: read`, `actions: read`, and `security-events: write`
And it sets `codeql-languages: javascript-typescript`.
