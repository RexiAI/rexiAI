# 25 — Verification: 023-legal-notice

Attempt 1, phase 1 (full run). Mode: full. SPEC_LOOP_COUNT=0, SPEC_PHASE1_RETRIES=0, SPEC_PHASE2_RETRIES=0.
Judged against human-gate decisions in `45-decisions.md` (personal data only via Vercel env `VITE_LEGAL_*`; visible `«NIF»` placeholder; `/legal` + `/aviso-legal`).

## Evidence: scenario traceability

command: .standards/scripts/check-scenario-traceability.sh --spec 023-legal-notice --json
exit: 0
at: 2026-12-10T09:58:14Z

{
  "checks": [1, 2],
  "passes": ["AC-023-01 — traced to a test", "AC-023-02 — traced to a test", "AC-023-03 — traced to a test", "AC-023-04 — traced to a test", "AC-023-05 — traced to a test"],
  "fails": []
}

## Evidence: full test suite

command: npm test
exit: 0
at: 2026-12-10T09:58:15Z
Test-run hash: 7aa024541b3843a80e4b124b01b63020704cab51f40bc33ee7f8f899460482f1

(pre-run hash identical — tree unchanged during run)
SUMMARY: mode=run exit=0 signal=1 log_lines=19 log=/tmp/pipeline/023-legal-notice-verifier-suite.log
 Test Files  121 passed (121)
      Tests  798 passed | 1 skipped (799)

Skipped: 1 — pre-existing env-gated live test `describe.skipIf(!LIVE)` in
`src/__tests__/AC-006-bot-adapter.test.ts:705` ("records a two-human meeting…", AC-006-14/19).
Not touched by this spec; same skip accepted in prior verified specs (e.g. 020). Flagged, not counted as a 023 finding.
full log: §Raw log: full test suite

## Evidence: complexity gate

command: npx eslint index.html-excluded changed TS/TSX: src/App.tsx src/components/Footer.tsx src/content/legalEntity.ts src/i18n/locales/en.ts src/i18n/locales/es.ts src/pages/Privacy.tsx src/pages/routing.ts vite.config.ts src/__tests__/AC-023-legal-entity.test.ts src/__tests__/AC-023-legal-notice.test.ts src/__tests__/AC-023-static-html.test.ts src/components/LegalPageNav.tsx src/content/legalNotice.ts src/pages/LegalNotice.tsx vite.legal-html.ts
exit: 0
at: 2026-12-10T09:58:36Z

(no output — eslint `complexity ≤6` and all rules clean)
Also: `npx tsc -b` exit 0.

## Evidence: design-principles gate

command: .standards/scripts/check-code-principles.sh --json
exit: 0
at: 2026-12-10T09:58:43Z

tier: production; gates: complexity, dry, yagni, solid, component-per-file, property-tests, comments, naming, null-discipline
"fails": []
WARNs touching spec-023 files (verbatim; flagged to Architect, not a stop):
- Method body >20 lines (node): ./src/pages/LegalNotice.tsx:11:62:LegalNotice:KISS_LINES=44
- Method body >20 lines (node): ./src/pages/Privacy.tsx:11:53:SectionView:KISS_LINES=43
- Method body >20 lines (node): ./src/pages/Privacy.tsx:55:90:Privacy:KISS_LINES=29
- Possible duplication (2x identical 4-line block, first at ./src/pages/LegalNotice.tsx:54): ← {doc.backHome} /</a> /</main> /<a className="privacy__back" href="/">
- Possible duplication (2x identical 4-line block, first at ./src/pages/LegalNotice.tsx:20): }, [doc.title]) /return ( /<div className="privacy"> /document.title = 'RexiAI'
- Naming: boolean flag parameter (hasNif) (./src/content/legalEntity.ts:47)
Remaining WARNs are pre-existing in files untouched by this spec (api/*, src/domain/*, tests of 006, shell scripts) — full JSON in session transcript; none are FAIL.

## Evidence: scenario-to-behavior spot check

command: manual read of AC-023-02 and AC-023-04 against src/__tests__/AC-023-legal-notice.test.ts
exit: 0
at: 2026-12-10T10:00:00Z

- AC-023-02-01..04: tests set path /legal, /aviso-legal/, no pathname, /privacy; assert h1 "Aviso legal", hero absent, isLegalNoticePath false, privacy h1 present — match Given/When/Then.
- AC-023-04-01..03: footer (`contentinfo`) contains `LEGAL_ENTITY.name` and link href `/legal` labelled "Aviso legal"/"Legal notice"; privacy link remains in EN. Literal "«NOMBRE Y APELLIDOS»" replaced by `LEGAL_ENTITY.name` per decision 1 (env-only personal data) — consistent with recorded override.

## Unaccounted behavior

Finding: none. `LegalPageNav`, `vite.legal-html.ts` (`%VITE_LEGAL_NAME%` noscript injection), `hasNif` export, `tsconfig.node.json` include trace to Tasks + decisions 1–3.

## Verdict

**PASS** — every gate ran; traceability exit 0, suite exit 0, eslint/tsc exit 0, design-principles exit 0 with 0 FAIL (WARNs flagged above).
## Raw log: full test suite

command: npm test
exit: 0
at: 2026-12-10T09:58:15Z


> rexiai-website@0.0.0 test
> vitest run --exclude '.standards/**'


 RUN  v5.1.1 /home/dbueno/projects/rexiAI-023

warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
pre-commit: no repo-local hook and no convention entrypoint found — skipping (nothing enforced here)

 Test Files  121 passed (121)
      Tests  798 passed | 1 skipped (799)
   Start at  10:58:15
   Duration  20.28s (environment 64%, tests 20%, setup 9%, import 5%, transform 2%, worker 1%)

Environment  jsdom was created 121 times · 122.26s total, 64% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments


# Re-verification — attempt 2, phase 1

Trigger: Mutation Runner BLOCK (scoped Stryker 71.03% < 80%). Coder added tests only
(src/__tests__/AC-023-mutation-kill.test.ts, src/__tests__/AC-023-render-structure.test.ts).
Scoped: suite, lint/complexity, build, prettier, traceability, design-principles, tree-delta check.
Mutation score itself is re-measured by stage 5a, not here.

## Evidence: tree delta since attempt 1

command: PATH=/tmp/opencode/fg:$PATH .standards/scripts/test-run-reuse.sh --print-hash  (git shim filtering status records for AC-023-mutation-kill.test.ts, AC-023-render-structure.test.ts, 30-report.md)
exit: 0
at: 2026-12-10T10:30:19Z

7aa024541b3843a80e4b124b01b63020704cab51f40bc33ee7f8f899460482f1
= attempt-1 Test-run hash exactly. Therefore no production file and no pre-existing test changed
since attempt 1; the only deltas are the two new test files plus 30-report.md (stage 5a artifact).
No existing test weakened (byte-identical). Note: production files show mtime 10:24:46Z (stash pop) but content is unchanged per hash.

## Evidence: full test suite

command: npm test
exit: 0
at: 2026-12-10T10:28:45Z
Test-run hash: f02dbd894a247dc6d097a66b8d14bff54f3027236db36807e89562a1a5e61b16

(pre-run hash identical — tree unchanged during run)
Test Files 123 passed; same 1 pre-existing env-gated skip (AC-006 live test) as attempt 1.

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2026-12-10T10:29:10Z

✖ 14 problems (0 errors, 14 warnings) — all no-console warnings in tests/e2e/*.e2e.ts and other pre-existing files; none in spec-023 files.
Lint is genuinely clean (exit 0) on the current tree; the Coder's stashed-baseline exit 1 is not reproducible here and is not evidence about this tree.
Also: npm run build exit 0; npx prettier --check . exit 0 ("All matched files use Prettier code style!").

## Evidence: scenario traceability

command: .standards/scripts/check-scenario-traceability.sh --spec 023-legal-notice --json
exit: 0
at: 2026-12-10T10:30:19Z

{"checks":[1,2],"passes":["AC-023-01 — traced to a test","AC-023-02 — traced to a test","AC-023-03 — traced to a test","AC-023-04 — traced to a test","AC-023-05 — traced to a test"],"fails":[]}

## Evidence: design-principles gate

command: .standards/scripts/check-code-principles.sh --json
exit: 0
at: 2026-12-10T10:30:19Z

"fails": []  — no new WARN in the two new test files; WARN set otherwise as attempt 1.

## Verdict (attempt 2, phase 1)

**PASS** — all re-run gates exit 0; production code byte-identical to attempt 1. Stage 5a may re-run mutation.
