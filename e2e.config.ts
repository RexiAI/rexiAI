// e2e.config.ts — agentic-E2E config for RexiAI (spec 004 Task 8; the e2e
// standard: .standards/skills/e2e-testing/SKILL.md). The `e2e` framework
// package is NOT a repo dependency and no new npm dependency may be added, so
// the journeys are plain executable scripts with zero npm imports.
// Execution:
//   REXI_E2E_SITE_URL=https://<deployment> node tests/e2e/landing.e2e.ts
//   REXI_E2E_ADMIN_URL=https://<preview> REXI_E2E_ADMIN_USERNAME=... \
//     REXI_E2E_ADMIN_PASSWORD=... node tests/e2e/admin-login.e2e.ts
// The e2e-runner stage runs them directly, or acts the Playwright-MCP playbook
// each journey's header documents (same contract).
// Governance rules encoded here:
//   1. Model ids arrive ONLY from the environment (E2E_AGENT_MODEL /
//      E2E_JUDGE_MODEL) — naming a provider/model in a tracked file is a
//      standards violation.
//   2. Telemetry must be opted out in the launching shell:
//      export E2E_TELEMETRY_DISABLED=1 (repo policy, not a suggestion).
//   3. Budgets bound every run; exhaustion exits 3 — shrink the journey, do
//      not raise the number.
//   4. Replay cache explicit; "read-only" in CI with --strict-cache.

const agentModel = process.env['E2E_AGENT_MODEL'] // actor model id (env-sourced)
const judgeModel = process.env['E2E_JUDGE_MODEL'] // judge model id (env-sourced)

export default {
  tests: 'tests/**/*.e2e.ts',

  models: {
    agent: agentModel,
    judge: judgeModel,
  },

  targets: [
    {
      id: 'site',
      url: process.env['REXI_E2E_SITE_URL'] || 'http://localhost:4173',
    },
    {
      id: 'admin',
      url: process.env['REXI_E2E_ADMIN_URL'] || 'http://localhost:4173',
    },
  ],

  budget: {
    default: {
      modelCalls: 120,
      actions: 240,
      timeout: 600_000,
    },
    agent: {
      modelCalls: 90,
    },
  },

  cache: 'read-write',

  artifacts: {
    report: '.e2e/report.json',
    junit: 'junit.xml',
    failures: '.e2e/failures/',
  },
} as const
