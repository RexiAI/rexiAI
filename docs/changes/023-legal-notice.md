# 023-legal-notice

> Spec pipeline archive. Original source: `specs/023-legal-notice/` (deleted by this script).
> Archived: 2026-12-10

## Original ask

# 023 — Legal notice (Aviso legal) with the owner's legal identity

## Problem

Meta business verification for the WhatsApp API rejects the website because the
business's legal name does not appear on it. The site is run by a Spanish
autónomo, and Spanish law (LSSI-CE art. 10) already requires a professional
website to show the owner's identity anyway.

## What we want

- A footer line on every page with the legal name **«NOMBRE Y APELLIDOS»** and a
  link to a new **Aviso legal** page.
- An **Aviso legal** page (route like the existing privacy page) containing:
  - Titular: «NOMBRE Y APELLIDOS» (autónomo)
  - Domicilio: «DOMICILIO»
  - Contact: a contact email (reuse the one the site already shows; if none, a
    placeholder the owner fills in)
  - NIF: shown only if the owner provides it (leave a clearly marked TODO config
    value, never a made-up number)
  - Short standard LSSI text: object of the site, intellectual property, liability.
- Text in the site's existing languages (follow how the privacy page handles i18n).
- The legal name must be present in the server-rendered/static HTML so an external
  crawler (Meta) can read it without running JS, if the build allows it; otherwise
  at least in the footer of every route.

## Out of scope

- Cookie banner, terms of sale.

## Tasks

# 023 — Legal notice: tasks

Grounding: `src/content/legalEntity.ts` (LEGAL_ENTITY from VITE_LEGAL_* with
placeholder fallbacks), `src/pages/routing.ts` (`isPrivacyPath`), `src/App.tsx`
(route switch), `src/components/Footer.tsx`, `src/i18n/locales/{es,en}.ts`,
`index.html` (SPA shell, `<div id="root">`), `vercel.json` (rewrite all → index.html),
`src/__tests__/privacy-page.test.tsx` (test pattern).

## Task 1 — Legal identity defaults
- `LEGAL_ENTITY.name` falls back to `«NOMBRE Y APELLIDOS»` when `VITE_LEGAL_NAME` is unset/blank (replaces `«NOMBRE Y APELLIDOS»`).
- `LEGAL_ENTITY.address` falls back to `«DOMICILIO»` when `VITE_LEGAL_ADDRESS` is unset/blank.
- `LEGAL_ENTITY.email` fallback stays `info@rexi-ai.com`.
- NIF has no invented value: when `VITE_LEGAL_NIF` is unset/blank, a new exported flag/accessor (e.g. `hasNif` or `nif: string | null`) reports "not provided"; a `TODO` comment in `legalEntity.ts` names `VITE_LEGAL_NIF` as the owner-filled value. No 8-digit+letter literal appears in source.
- Existing privacy page keeps rendering (its NIF placeholder behaviour may remain `«NIF»`).

## Task 2 — Aviso legal route
- `routing.ts` exports `isLegalNoticePath()` true for `/legal`, `/aviso-legal` (trailing slashes tolerated, missing pathname → false, same defensive style as `isPrivacyPath`).
- `App.tsx` renders a `LegalNotice` page for those paths instead of Landing/Privacy.
- No `vercel.json` change required (catch-all rewrite already serves index.html).

## Task 3 — Aviso legal content (es + en)
- New `src/content/legalNotice.ts` exporting `legalNotice.es` and `legalNotice.en`, same section-shape approach as `privacy.ts`.
- Each locale contains: title (es `Aviso legal`, en `Legal notice`); Titular line with `LEGAL_ENTITY.name` and `autónomo` (en: `self-employed (autónomo)`); domicilio = `LEGAL_ENTITY.address`; contact = `LEGAL_ENTITY.email` as `mailto:` link; NIF line only when provided; sections: object of the site, intellectual property, liability.
- Both locales have the same number of sections (parity).
- Page has one `h1`, language switch works as on privacy page.

## Task 4 — Footer on every page
- `Footer` shows the legal name `LEGAL_ENTITY.name` and a link `href="/legal"` labelled `dict.footer.legalNotice` (es `Aviso legal`, en `Legal notice`); existing privacy link kept.
- Footer rendered on Landing, Privacy and LegalNotice pages.
- es and en dictionaries both define `footer.legalNotice`.

## Task 5 — Legal name in static HTML
- `index.html` contains the literal text `«NOMBRE Y APELLIDOS»` outside `#root` JS rendering (e.g. a `<noscript>` block or static footer inside `<body>`), with a link to `/legal`, so a non-JS crawler reads it on every route (all routes are served index.html by `vercel.json`).
- A test reads `index.html` from disk and asserts the literal and the `/legal` href.

## Open questions (non-blocking; defaults chosen)
- Route slug: chose `/legal` canonical + `/aviso-legal` alias (mirrors `/privacy` + `/privacidad`).
- NIF: omitted until owner sets `VITE_LEGAL_NIF` in Vercel. Owner to supply.
- Name/address hardcoded as fallbacks though personal data was previously kept out of git per `legalEntity.ts` comment; the informal spec states them explicitly, so they go in source. Owner confirm.

## Acceptance scenarios

## AC-023-01-01 — Name default
## AC-023-01-02 — Address default
## AC-023-01-03 — Email default reused
## AC-023-01-04 — Env overrides default
## AC-023-01-05 — NIF not provided
## AC-023-01-06 — NIF provided
## AC-023-02-01 — /legal renders legal notice
## AC-023-02-02 — Spanish alias
## AC-023-02-03 — Missing pathname
## AC-023-02-04 — Other paths unaffected
## AC-023-03-01 — Spanish identity block
## AC-023-03-02 — Mandatory sections
## AC-023-03-03 — Language switch
## AC-023-03-04 — NIF hidden when absent
## AC-023-03-05 — NIF shown when provided
## AC-023-04-01 — Landing footer
## AC-023-04-02 — Footer on privacy and legal pages
## AC-023-04-03 — English label
## AC-023-05-01 — index.html carries the name without JS

## Verification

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

## Post-PR CI check (phase 2, round 1)

PR: https://github.com/RexiAI/rexiAI/pull/133 — head 0303877dc9ce4970c7fcd0f4a1001238cfa1a8ce

## Evidence: post-PR CI check round 1

command: gh pr checks 133 --repo RexiAI/rexiAI --watch --interval 30 ; gh pr checks 133 --repo RexiAI/rexiAI --json name,state,bucket,workflow,link
exit: 0
at: 2026-12-10T12:19:42Z

[{"bucket":"skipping","name":"Docker Build & Push","state":"SKIPPED","workflow":"CI"},{"bucket":"pass","name":"Vercel Preview Comments","state":"SUCCESS","workflow":""},{"bucket":"pass","name":"Unit Tests","state":"SUCCESS","workflow":"CI"},{"bucket":"pass","name":"Lint & Format","state":"SUCCESS","workflow":"CI"},{"bucket":"pass","name":"Build","state":"SUCCESS","workflow":"CI"},{"bucket":"pass","name":"Vercel","state":"SUCCESS","workflow":""}]

| Check | Result |
|---|---|
| Unit Tests | PASS |
| Lint & Format | PASS |
| Build | PASS |
| Vercel | PASS |
| Vercel Preview Comments | PASS |
| Docker Build & Push | SKIPPED (push-to-main only; not a fail) |

Failing check IDs: none. Pending: none. Log excerpt: n/a (no failures).
Mergeability: `gh pr view 133 --json mergeable,mergeStateStatus` → MERGEABLE / CLEAN.

## Verdict (phase 2, round 1)

**PASS** — all checks on head 0303877 terminal, zero failures. Phase-2 retries used: 0.

## Quality gates

# 30 — Report: 023-legal-notice (stage 5a, Mutation Runner)

## Verdict: GREEN — scoped mutation score 80.37% ≥ 80% threshold (re-run after phase-1 remediation round 1)

| Row | Value |
|---|---|
| Verifier verdict (carried forward) | PASS (`25-verification.md`, attempt 2, phase 1; attempt 1 also PASS) |
| Conformance tier | production (mutation gate applies) |
| Mutation score | **scoped** (6 files) 80.37% incl. no-coverage (83.50% covered); killed 86, survived 17, no-coverage 4; threshold 80% — MET |
| Complexity summary (carried) | eslint complexity ≤6 clean, `tsc -b` 0, check-code-principles 0 FAIL |
| Equivalent mutants | see below |
| Remediation record | Phase 1, attempt 2, round 1: prior mutation BLOCK (71.03% scoped) resolved by remediation round 1 (new tests `AC-023-render-structure.test.ts` etc.) and Verifier attempt 2 PASS; mutation re-run met threshold in one scope pass (no survivor pass needed). Phase 2: none. |

## Evidence: mutation scope pass

command: npm run mutation -- --only src/App.tsx,src/components/Footer.tsx,src/pages/Privacy.tsx,src/pages/routing.ts,src/pages/LegalNotice.tsx,src/components/LegalPageNav.tsx
exit: 0
at: 2026-12-10T10:31:19Z

Note: `run-mutation.sh --base` fails (`--since` unsupported by Stryker 10.1.1; tooling defect), so scope set via `--only` on the six changed mutable files. Score is scoped, not whole-tree.
Per-file: App 100, LegalPageNav 100, Privacy 83.33, LegalNotice 80.00, routing 79.41, Footer 66.67.

### Remaining survivors (named)
- `src/pages/routing.ts` (10 survived + 4 no-cov): `typeof window === 'undefined'` guards in the four predicates — **equivalent under jsdom** (window always defined, branch unreachable); `window.location?.pathname` optional chaining (location always an object); trailing-slash regex variant behaviour-equal for single slash.
- `src/pages/Privacy.tsx` (4): pre-existing SectionView rendering, not spec scope.
- `src/pages/LegalNotice.tsx` (2): React `key` callbacks/strings, not observable.
- `src/components/Footer.tsx` (1): className string literal.

Equivalent (un-killable) mutants: the four `typeof window === 'undefined'` guards in routing.ts (and the associated `window.location?.` optional chaining). Others are killable but left; threshold met.

## Evidence: final test status

command: npm test
exit: 0
at: 2026-12-10T10:31:40Z

807 passed | 1 skipped (808).

## Warnings carried
- Pre-existing env-gated LIVE skip: `describe.skipIf(!LIVE)` in `src/__tests__/AC-006-bot-adapter.test.ts:705`; untouched by 023.
- check-code-principles WARNs (non-blocking): LegalNotice 44 lines, Privacy SectionView 43 / Privacy 29 lines (>20), 2× duplicated 4-line blocks, naming boolean flag param `hasNif` (legalEntity.ts:47).
- Tooling: `run-mutation.sh` `--since` unsupported by Stryker 10.1.1 — fix the script.

Nothing committed or pushed.
PR: https://github.com/RexiAI/rexiAI/pull/133

## 15-design.md

# Design Spec: 023-legal-notice

Mixed surface: Tasks 2-5 have a frontend surface. Task 1 (legal identity defaults in `legalEntity.ts`) is out of scope for design.

## Design Read
Small-business legal page: a plain, trustworthy document that reuses the existing Privacy page chrome. It is a compliance surface, so it should read clearly and not stand out. It is not a new visual direction.

## Dial Values
- DESIGN_VARIANCE: 1 — A legal page must match the existing Privacy page one-to-one. Any variation would add risk and inconsistency.
- MOTION_INTENSITY: 0 — Static. No animation on a legal document.
- VISUAL_DENSITY: 4 — Same prose density as Privacy: 780px measure, modest section spacing.

## Design System / Foundation
Existing in-repo system, with no new dependency: CSS custom properties in `src/index.css` (`--color-zinc-*`, `--space-*`, `--text-*`, `--radius-*`), shared chrome (`.nav`, `.footer`, `.lang-*`) in `App.css`, and the document-body pattern from `Privacy.css`. LegalNotice reuses the `.privacy__*` classes (or a thin `LegalNotice.css` that follows the same BEM-style, property-ordered rules) rather than inventing a new look. Do not copy the Privacy table markup; the notice has no tables.

## Global Tokens
- Font: Geist, system-ui, sans-serif (existing); body 400, headings per Privacy.css
- Accent color: none added. Links use zinc-900/zinc-600 with underline as `.footer__link` does
- Neutral base: zinc (existing tokens)
- Corner-radius system: soft, existing `--radius-md` (12px) / `--radius-lg` (16px); the page itself needs no rounded elements
- Theme: light (existing, white page)
- Icon library: none. The only glyph is the "←" back-link text, as on Privacy

## Design Laws

| Task | Law | Applies to | Concrete consequence | How a reviewer checks it |
|---|---|---|---|---|
| 3 | Jakob's | Aviso legal page | Same layout as the Privacy page: nav with brand and language switcher, h1, sections, "← back" link | Compare `/legal` and `/privacy` side by side; the chrome is identical |
| 3 | Miller's | Notice body | 3 content sections (object, intellectual property, liability) plus 1 identity block of at most 4 rows (Titular, Domicilio, Contacto, NIF if present) | Count the groups and rows in the DOM |
| 3 | Gestalt (Common Region, Proximity) | Identity block | Identity rows sit in one `<dl>` or list block with a heading and `--space-8` before the next section, so the identity reads as one unit | Visual check; the identity rows live under one heading element |
| 3 | Hick's | Notice page | No choices beyond the language switch and back link; no accordions or tabs, all text visible at first paint | Count the interactive elements: nav brand, lang switch, mailto, back link |
| 3, 4 | Fitts's | Footer links, mailto, back link | Links have a hit area of at least 24px (matches `.footer__link` `min-height: 24px`); on touch viewports the footer links and the mailto link get at least 44px effective height via padding and `inline-flex` | Measure in DevTools at 375px width |
| 4 | Gestalt (Proximity) | Footer | Legal name sits with the RexiAI/© line; "Aviso legal" and "Privacidad" links sit together in the same span, separated by at least `--space-3` | Visual check |
| 4 | Von Restorff | Footer | No accent for the legal link; it is the same style as the privacy link. A compliance link should be discoverable, not loud | Computed style equals `.footer__link` |
| 5 | Tesler's | Static HTML | The no-JS requirement is absorbed by a `<noscript>` or static block inside `<body>`, with the name and a `/legal` link. The user never sees it with JS on | Load `index.html` with JS disabled and check the text is present |
| 3, 4 | Doherty | Route and footer | Static, instant content; no loading state needed | Navigate and see content without a spinner |

**Deliberate violations:** none.

**Judged inapplicable for this spec:**
- Serial Position, Peak-End, Zeigarnik, Goal-Gradient — no list ordering that matters, no multi-step flow or progress
- Choice Overload, Pareto — no choices
- Aesthetic-Usability — no styling beyond the existing system
- Parkinson's and Flow — no interactions to pace

## Per-Task Directives

### Task 2: Aviso legal route
- Layout: single-column document page, a shell identical to Privacy (`.privacy` wrapper, `<main id="main">`, `SkipLink`)
- Components: `LegalNotice` page, `SkipLink`, `LanguageSwitcher`, `Footer`
- Typography: h1 `--text-3xl`; h2 as the `privacy__heading` style; body `--text-base`
- Motion: static
- A11y: one `h1`; `<main id="main">` is the SkipLink target; `document.title` is `<title> · RexiAI` with the same cleanup as Privacy
- Anti-patterns to avoid: a new nav or layout variant; a hero or a card-grid look
- Watch items: `/legal` and `/aviso-legal` render identical output; trailing slash works

### Task 3: Aviso legal content (es + en)
- Layout: h1 (title), optional lead line, identity block (`<dl>`: Titular, Domicilio, Contacto, NIF only if provided), then sections object / intellectual property / liability, then "← Volver"
- Components: `<dl>`, `<section>` with `h2`, `<a href="mailto:…">`; reuse `.privacy__text`, `.privacy__heading`, `.privacy__back`
- Typography: dt in zinc-500 `--text-sm`, dd in zinc-900 `--text-base`; wraps at 375px with no horizontal scroll
- Motion: static
- A11y: contrast of zinc-500 on white is borderline (about 4.8:1 for `#71717a`); keep it only for `--text-sm` meta labels, not for values. The mailto link is underlined, not colour-only. `lang` follows the locale
- Anti-patterns to avoid: showing a NIF placeholder or invented number (omit the row entirely when not provided); the em-dash filler lines "TODO"; a "last updated" date that is invented
- Watch items: es and en have the same number of sections; the address and email come from `LEGAL_ENTITY`, not hard-coded in the copy; the `autónomo` wording is exact per the tasks

### Task 4: Footer on every page
- Layout: the existing `.footer` flex row, `justify-content: space-between`. Left span: "RexiAI" plus the legal name, `«NOMBRE Y APELLIDOS»`. Right span: © line, then privacy and legal-notice links
- Components: `Footer`, with `.footer__link` for both links; a `·` or `--space-3` gap between the links
- Typography: `--text-sm`, zinc-600 (existing)
- Motion: static
- A11y: link text is descriptive ("Aviso legal", not "aquí"); wrapping on narrow screens remains legible (`flex-wrap` exists); focus-visible is inherited from the existing link style
- Anti-patterns to avoid: a second footer implementation. Privacy.tsx currently inlines its own `<footer>` duplicate, so reuse `Footer` instead (the tasks require Footer on Landing, Privacy and LegalNotice); a link in a new colour
- Watch items: the privacy link is still present; `footer.legalNotice` is defined in both locales; one `<footer>` landmark per page

### Task 5: Legal name in static HTML
- Layout: a `<noscript>` block in `index.html` `<body>`, outside `#root`: the name `«NOMBRE Y APELLIDOS»` plus `<a href="/legal">Aviso legal</a>`. With JS off it shows as simple unstyled text. No inline `style` attributes beyond what is needed for legibility, and no tokens exist at this level
- Components: plain HTML only
- Typography: browser default or inherited; keep it to one short line (`<p>`)
- Motion: static
- A11y: link text readable without CSS; `lang` is inherited from `<html>`
- Anti-patterns to avoid: a visually hidden but JS-on-visible duplicate, which would show the name twice for real users; keyword stuffing
- Watch items: the literal string is exact (the test greps for it); the block sits outside `#root`; the `/legal` href is present

## Out-of-scope tasks
- Task 1 — legal identity defaults (`legalEntity.ts`, no visual surface)

## 40-deploy.md

# 40-deploy — spec 023-legal-notice

Repo classification: frontend (vercel.json, Vercel Git integration)
Phase-3 attempt: 2 of 3 (attempt 1 ESCALATED: preview behind Vercel Authentication, no bypass available)
Deploy URL: https://rexi-fpc3eol3v-danielbueno76-4270s-projects.vercel.app
Timestamp: 2026-12-10T12:30:00Z

## Deployment identity
command: gh pr view 133 (statusCheckRollup, context Vercel)
exit: 0
at: 2026-12-10T12:21:30Z
PR #133 head 0303877dc9ce4970c7fcd0f4a1001238cfa1a8ce; Vercel status SUCCESS -> deployment dpl_82PhGAUpzbhYA3QLqyGBiPLeNvDi (target preview, Ready, build 33s).
Note: `vercel inspect --json` does not expose githubCommitSha in the fields read; identity rests on the head-commit Vercel status.
Build status: pass

## Health check (header x-vercel-protection-bypass; secret not recorded)
command: curl -H "x-vercel-protection-bypass: <redacted>" <url>{/,/legal,/aviso-legal}
exit: 0
at: 2026-12-10T12:29:00Z
/ 200 (2417 B); /legal 200 (2254 B); /aviso-legal 200 (2254 B)
Health status: pass

## Static HTML
`<noscript>` block present in served HTML (multi-line):
<noscript> <p>RexiAI · «NOMBRE Y APELLIDOS» · <a href="/legal">Aviso legal</a></p> </noscript>
Status: pass

## Rendered DOM (headless Chrome via CDP, bypass header set)
command: node /tmp/opencode/d/cdp.mjs (temp script, outside repo)
exit: 0
at: 2026-12-10T12:30:00Z
- /legal: title "Aviso legal · RexiAI", h1 "Aviso legal", titular/NIF/domicilio/contacto sections rendered (placeholders «NOMBRE Y APELLIDOS», «NIF», «DIRECCIÓN FISCAL COMPLETA» — expected, VITE_LEGAL_* unset).
- /aviso-legal: same content as /legal (title, h1, sections).
- Footer on /, /legal, /aviso-legal: "RexiAI · «NOMBRE Y APELLIDOS» © 2026 RexiAI. ... Política de privacidad Aviso legal"; footer link "Aviso legal" -> href /legal.
Status: pass

## E2E
The repo's agentic E2E journeys (tests/e2e/*.e2e.ts) target an already-running local docker-jitsi stack, have no legal-notice journey, and do not support the bypass header. Not run against the preview; the live-preview checks above cover the spec's acceptance surface.
E2E: skip (not applicable)

Build: pass | Health: pass | E2E: skip
Verdict: PASS

## 45-decisions.md

# 023 decisions (human gate, APPROVED)

1. Legal name/address/email/NIF are not committed: only Vercel env `VITE_LEGAL_*` (existing `legalEntity.ts`); fallbacks stay placeholders. `index.html` `<noscript>` takes `%VITE_LEGAL_NAME%`, injected at build by `vite.legal-html.ts` (placeholder when blank). Overrides Task 1 defaults, AC-023-01-01/02 and AC-023-05-01 literal name; tests assert placeholders/token instead.
2. NIF shows the visible `«NIF»` placeholder until `VITE_LEGAL_NIF` is set (`hasNif` exported). Overrides AC-023-03-04 (hidden when absent).
3. Route `/legal` primary, `/aviso-legal` alias.
4. Scenario IDs keep the 3-part form `AC-023-NN-NN` (already in acceptance headings).
