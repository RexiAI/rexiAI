# 040 — English funnel URLs and filenames (`/result`, `/thank-you`)

Design: skipped (no UI surface)

## Tasks

### 1. Rename HTML entrypoints, Vite build inputs, dev/preview routes, and Vercel 301 redirects
Rename the static funnel HTML entrypoints to English, update Vite multi-page inputs and dev/preview routing, and configure permanent 301 redirects from the legacy Spanish URLs in Vercel.

**Acceptance criteria:**
- `result.html` exists at the repository root and loads `<script type="module" src="/src/funnel/resultPage.ts"></script>`; `resultado.html` is removed.
- `thank-you.html` exists at the repository root and loads `<script type="module" src="/src/funnel/thankYouPage.ts"></script>`; `gracias.html` is removed.
- Both HTML entrypoints preserve existing `<html lang="es">`, `<meta name="robots" content="noindex" />`, DOM element IDs, CSS classes, and Spanish user-facing copy unchanged.
- `vite.config.ts` `build.rollupOptions.input` declares `result: 'result.html'` and `thankYou: 'thank-you.html'` (removing `resultado` and `gracias` keys), and `vite build` emits `dist/index.html`, `dist/quiz.html`, `dist/result.html`, and `dist/thank-you.html` (and does not emit `dist/resultado.html` or `dist/gracias.html`).
- `src/funnel/routes.ts` maps `/result` → `/result.html`, `/thank-you` → `/thank-you.html`, `/resultado` → `/result.html`, and `/gracias` → `/thank-you.html` in `resolveFunnelRoute` and `resolveFunnelRequestUrl`, preserving trailing-slash stripping, query-string forwarding, and existing `/quiz`, `/privacy`, `/privacidad`, `/legal`, `/aviso-legal` mappings.
- `vercel.json` `redirects` contains `{ "source": "/resultado", "destination": "/result", "permanent": true }` and `{ "source": "/gracias", "destination": "/thank-you", "permanent": true }`, and removes the old `/result` → `/resultado` redirect while keeping `cleanUrls: true`, `trailingSlash: false`, all `headers`, and all `rewrites` unchanged.

**Acceptance scenarios:** `specs/040-english-funnel-urls/20-acceptance/AC-040-01-entrypoints-routing-redirects.md`

---

### 2. Rename `src/funnel/` source modules, stylesheets, and exported symbols to English
Rename the remaining Spanish-named TypeScript and CSS files under `src/funnel/` and align their exported symbols to consistent English names while keeping all runtime behavior identical.

**Acceptance criteria:**
- The following 8 files are renamed and the old Spanish-named files are removed:
  - `src/funnel/resultadoContent.ts` → `src/funnel/resultContent.ts`
  - `src/funnel/resultadoInsights.ts` → `src/funnel/resultInsights.ts`
  - `src/funnel/resultadoNoEncaja.ts` → `src/funnel/resultDisqualified.ts`
  - `src/funnel/resultadoPage.ts` → `src/funnel/resultPage.ts`
  - `src/funnel/resultadoPage.css` → `src/funnel/resultPage.css`
  - `src/funnel/resultadoPageView.ts` → `src/funnel/resultPageView.ts`
  - `src/funnel/graciasPage.ts` → `src/funnel/thankYouPage.ts`
  - `src/funnel/graciasPage.css` → `src/funnel/thankYouPage.css`
- Exported symbols match English naming:
  - `src/funnel/resultContent.ts` exports `RESULT_CONTENT`, `PERSONA`, `firstName`, and `levelLabel`.
  - `src/funnel/resultInsights.ts` exports `DiagnosticPointId`, `DiagnosticPoint`, and `buildDiagnosticPoints`.
  - `src/funnel/resultDisqualified.ts` exports `DisqualifiedOptions` and `initDisqualifiedForm`.
  - `src/funnel/resultPage.ts` exports `ResultPageOptions` and `initResultPage`.
  - `src/funnel/resultPageView.ts` exports `ResultView`, `showResultViews`, `hideResultPage`, `renderPersonaAvatar`, `renderQualifiedContent`, `showPlanBNotice`, and `hidePlanBNotice`.
  - `src/funnel/thankYouPage.ts` exports `initThankYouPage`.
- All intra-funnel imports (`src/funnel/*.ts`) resolve exclusively to the renamed English module and stylesheet paths, and `tsc -b` succeeds with zero errors.
- All Meta Pixel events (`VeAgenda`, `VeCalendario`, `ResultadoSinFecha`, `ResultadoNoEncaja`, `VeGracias`, `AgendaPlanB`, `AgendaReservada`, `PageView`), Cal.com embed & geo-routing, Plan B fallback, disqualified webhook submission, and WhatsApp thank-you appointment rendering remain functionally unchanged.

**Acceptance scenarios:** `specs/040-english-funnel-urls/20-acceptance/AC-040-02-funnel-modules-symbols.md`

---

### 3. Update internal funnel navigation targets to `/result` and `/thank-you`
Switch all internal funnel redirects from the legacy Spanish URLs to the canonical English URLs.

**Acceptance criteria:**
- `src/funnel/quizPage.ts` invokes `ctx.navigate('/result')` (instead of `'/resultado'`) after `ESPERA_INFORME_MS` on valid quiz submission.
- `src/funnel/resultPage.ts` invokes `navigate('/thank-you')` (instead of `'/gracias'`) after `BOOKING_NAVIGATION_MS` when `onBooking` fires.
- `src/funnel/resultPage.ts` still invokes `navigate('/quiz')` when `readFunnelResult()` returns `null`.
- No file under `src/funnel/` calls `navigate('/resultado')` or `navigate('/gracias')`.

**Acceptance scenarios:** `specs/040-english-funnel-urls/20-acceptance/AC-040-03-internal-navigation.md`

---

### 4. Update unit, acceptance, E2E tests, and funnel documentation
Update all affected test suites, E2E journeys, and funnel URL references so the entire verification suite passes cleanly with the new English URLs and filenames.

**Acceptance criteria:**
- All affected Vitest test files under `src/__tests__/` import from the renamed `src/funnel/` modules/symbols, load `result.html` / `thank-you.html`, and assert `/result`, `/thank-you`, `vercel.json` 301 redirects, `vite.config.ts` inputs, and `src/funnel/routes.ts` mappings cleanly.
- `tests/e2e/geo-routing-and-legal.e2e.ts` waits for and asserts `/result` navigation (instead of `/resultado`).
- Funnel URL documentation checked by existing tests (`README.md`, `docs/migracion-quiz/02-cal-com-y-make.md`) reflects `/result` and `/thank-you` as canonical URLs.
- New acceptance tests trace every `AC-040-01`…`AC-040-15` scenario ID.
- `npm test -- --run`, `npm run lint`, `npm run build`, and `.standards/scripts/check-code-principles.sh` all pass with zero errors.

**Acceptance scenarios:** `specs/040-english-funnel-urls/20-acceptance/AC-040-04-tests-e2e-tracking.md`
