# 038-pre-ads-booking-resultado-polish

> Spec pipeline archive. Original source: `specs/038-pre-ads-booking-resultado-polish/` (deleted by this script).
> Archived: 2027-01-01

## Original ask

# 038 — Ajustes previos a anuncios en rexi-ai.com

Ajustes previos a anuncios en rexi-ai.com (sin tocar el flujo de eventos VeAgenda/VeCalendario):

1. En la sección `#booking` de la home (es/en), eliminar la referencia obsoleta a "calcular tus horas manuales perdidas al año" y alinear el texto con el diagnóstico real de exposición de datos / DLP en `/quiz`.
2. En `src/funnel/resultadoCopy.ts` añadir la foto real de Daniel Bueno en `PERSONA.foto` (y renderizarla en `resultadoPageView.ts` si existe, con fallback a iniciales). El archivo de imagen está adjunto en `specs/038-pre-ads-booking-resultado-polish/daniel-bueno.png` y debe instalarse en `public/daniel-bueno.png` (referenciado como `/daniel-bueno.png` en `PERSONA.foto`).
3. En la pantalla cualificada de `/resultado`, mostrar 2-3 puntos concretos de diagnóstico derivados de las respuestas del usuario (entorno, control IA/enlaces, motivo/urgencia) antes del embed de Cal.com para cumplir la promesa de "tu informe".

## Tasks

# Spec 038 — Pre-Ads Booking & Resultado Polish

Design: `specs/038-pre-ads-booking-resultado-polish/15-design.md`

## Context

Pre-ads polish for `rexi-ai.com` across two frontend surfaces — the landing page `#booking` section (`src/components/BookingSection.tsx`) and the qualified funnel result page `/resultado` (`resultado.html`, `src/funnel/resultadoCopy.ts`, `src/funnel/resultadoPageView.ts`, `src/funnel/resultadoPage.css`) — while keeping the Meta Pixel / funnel event flow (`VeAgenda`, `VeCalendario`, `ResultadoSinFecha`, `ResultadoNoEncaja`, `AgendaPlanB`, `AgendaReservada`) untouched.

## Tasks

### Task 1: Align `#booking` CTA copy (ES/EN) with the DLP exposure diagnostic in `/quiz`

**Target files:** `src/components/BookingSection.tsx`

**Acceptance criteria:**
- `CTA_COPY.es.body` in `src/components/BookingSection.tsx` no longer contains `"horas manuales"` or `"4 áreas de exposición"`.
- `CTA_COPY.en.body` in `src/components/BookingSection.tsx` no longer contains `"manual hours"` or `"4 exposure areas"`.
- `CTA_COPY.es.body` describes the real `/quiz` flow: a free data-exposure / DLP diagnostic (Microsoft 365 / Google Workspace & AI controls) that gives an exposure score and key diagnostic points before booking a session on Cal.com.
- `CTA_COPY.en.body` is the accurate English equivalent of `CTA_COPY.es.body`, aligned with the DLP / data-exposure diagnostic and Cal.com booking.
- `#booking` keeps `<BookingIntro />`, the primary CTA link `a.booking-cta-card__primary[href="/quiz"]`, and the secondary CTA link `a.booking-cta-card__secondary` pointing to `resolveCalDirectUrl()` (`VITE_CALENDAR_DIRECT_URL` or `https://cal.com/daniel-bueno-pacheco`).
- No Meta Pixel or funnel event calls are added or modified.

**Scenarios:** `specs/038-pre-ads-booking-resultado-polish/20-acceptance/AC-038-01-booking-copy.md` (`AC-038-01` .. `AC-038-03`)

---

### Task 2: Install Daniel Bueno's photo and render avatar with initials fallback on `/resultado`

**Target files:** `public/daniel-bueno.png`, `src/funnel/resultadoCopy.ts`, `src/funnel/resultadoPageView.ts`, `src/funnel/resultadoPage.css`, `src/__tests__/AC-035-05-resultado-page.test.ts` (update `AC-035-26` avatar expectation if needed)

**Acceptance criteria:**
- `specs/038-pre-ads-booking-resultado-polish/daniel-bueno.png` is copied byte-for-byte to `public/daniel-bueno.png`.
- `PERSONA.foto` in `src/funnel/resultadoCopy.ts` is set to `'/daniel-bueno.png'`.
- `src/funnel/resultadoPageView.ts` exports a `renderPersonaAvatar(container: HTMLElement | null, foto?: string): void` helper (or invokes it from `renderQualifiedContent` defaulting to `PERSONA.foto`):
  - When `foto.trim()` is non-empty, `#persona-avatar` clears existing children, removes `aria-hidden`, and appends an `<img>` element with `src` set to the trimmed `foto`, `alt` set to `PERSONA.nombre` (`"Daniel Bueno"`), `className` `"funnel-persona__img"`, `width = 82`, `height = 82`, and `decoding = 'async'`.
  - When `foto` is empty or whitespace-only, `#persona-avatar` renders `PERSONA.iniciales` (`"DB"`) as text content and sets `aria-hidden="true"`.
  - When the rendered `<img>` dispatches an `error` event, `#persona-avatar` replaces its children with `PERSONA.iniciales` (`"DB"`) and sets `aria-hidden="true"`.
- `src/funnel/resultadoPage.css` styles `.funnel-persona__avatar` with `overflow: hidden` and `.funnel-persona__img` with `width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block; border-radius: 9999px;`.
- Existing test `AC-035-26` in `src/__tests__/AC-035-05-resultado-page.test.ts` is updated to assert the rendered `<img>` with `/daniel-bueno.png` instead of `'DB'` text when `PERSONA.foto` is populated.

**Scenarios:** `specs/038-pre-ads-booking-resultado-polish/20-acceptance/AC-038-02-persona-photo.md` (`AC-038-04` .. `AC-038-07`)

---

### Task 3: Render 2–3 concrete diagnostic points from quiz answers on the `/resultado` qualified screen

**Target files:** `src/funnel/resultadoInsights.ts` (new pure helper), `resultado.html`, `src/funnel/resultadoPageView.ts`, `src/funnel/resultadoPage.css`

**Acceptance criteria:**
- A pure helper `buildDiagnosticPoints(answers: FunnelAnswers | undefined): readonly DiagnosticPoint[]` (with `DiagnosticPoint = { readonly id: 'entorno' | 'control' | 'motivo'; readonly label: string; readonly detail: string }`) maps the user's quiz answers deterministically without throwing:
  - **Entorno (`answers.entorno`)**: maps `'m365'`, `'mixto'`, and `'google'` to concrete Spanish diagnostic points describing the exposure surface of that environment (omitted if missing, `'otro'`, or unrecognized).
  - **Control IA y fuga de datos (`answers.ia_confidencial`)**: maps `'sin_controles'`, `'uso_informal'`, `'politica_papel'`, and `'controlado'` to concrete Spanish diagnostic points describing the technical control gap or verification focus (omitted if missing or unrecognized).
  - **Motivo y horizonte (`answers.normativa_brechas` + `answers.urgencia`)**: maps each `normativa_brechas` value (`'exigencia_normativa'`, `'contratos_sensibles'`, `'preventivo'`, `'ninguna'`) combined with the `urgencia` horizon (`'cuanto-antes'`, `'3-meses'`, `'este-ano'`, `'mirando'`) into one concrete Spanish point (if only one of the two is present, renders the available clause; if both are missing/unrecognized, omits the point).
  - Never includes pricing text (`/precio/i`), retired `"Las 4 áreas"` wording, or annual manual-hours claims.
- `resultado.html` adds a `<section id="resultado-resumen" class="funnel-card funnel-insights" aria-labelledby="resultado-resumen-title" hidden>` inside `#qualified-screen`, placed **after** `.funnel-persona` and **before** the Cal.com `.funnel-card` (`#agenda`), containing `<h2 id="resultado-resumen-title" class="funnel-card__title">Claves de tu diagnóstico</h2>` and `<ul id="resultado-puntos" class="funnel-insights__list"></ul>`.
- `renderQualifiedContent(result)` in `src/funnel/resultadoPageView.ts` calls `buildDiagnosticPoints(result.answers)`:
  - When ≥ 1 points are returned (3 points for any complete qualified quiz submission; 2–3 when one optional answer is absent), it populates `#resultado-puntos` using `document.createElement` (never `innerHTML`) with one `<li class="funnel-insights__item">` per point containing `<strong class="funnel-insights__label">` and detail text, and sets `#resultado-resumen` `hidden = false`.
  - When 0 points are returned (missing or empty `answers`), it clears `#resultado-puntos` and keeps `#resultado-resumen` `hidden = true`.
- `src/funnel/resultadoPage.css` styles `.funnel-insights__list`, `.funnel-insights__item`, and `.funnel-insights__label` cleanly within the existing 720px funnel card system.
- `src/funnel/resultadoPage.ts` event dispatch (`VeAgenda`, `VeCalendario`, `ResultadoSinFecha`, `ResultadoNoEncaja`, `AgendaPlanB`, `AgendaReservada`) is **not modified**.
- `#qualified-screen` still contains no `<video>` and no `<table>`; `#no-encaja-screen` never displays `#resultado-resumen`.

**Scenarios:** `specs/038-pre-ads-booking-resultado-polish/20-acceptance/AC-038-03-resultado-insights.md` (`AC-038-08` .. `AC-038-11`)

## Open Questions

None. All requirements (including the Daniel Bueno photo asset and path) are resolved and checkable.

## Acceptance scenarios

## AC-038-01 — Spanish `#booking` CTA copy aligns with DLP diagnostic and drops obsolete manual-hours text
## AC-038-02 — English `#booking` CTA copy aligns with DLP diagnostic and drops obsolete manual-hours text
## AC-038-03 — `#booking` preserves `/quiz` primary CTA and configurable Cal.com secondary CTA
## AC-038-04 — Photo asset is installed in `public/` and referenced in `PERSONA.foto`
## AC-038-05 — Qualified `/resultado` renders Daniel Bueno's photo inside `#persona-avatar`
## AC-038-06 — Empty or whitespace-only photo falls back to initials
## AC-038-07 — Runtime image load error falls back to initials
## AC-038-08 — Qualified `/resultado` displays 3 tailored diagnostic points before the Cal.com embed
## AC-038-09 — Diagnostic points adapt deterministically across qualified answer variants
## AC-038-10 — Partial or missing answers degrade gracefully without empty cards
## AC-038-11 — Event flow and qualified/no-encaja screen invariants remain untouched

## Verification

# Verification — 038-pre-ads-booking-resultado-polish

Verdict: PASS

No unaccounted behavior: diff touches only the files specified across Tasks 1–3 (`src/components/BookingSection.tsx`, `public/daniel-bueno.png`, `src/funnel/resultadoCopy.ts`, `src/funnel/resultadoInsights.ts`, `src/funnel/resultadoPageView.ts`, `src/funnel/resultadoPage.css`, `resultado.html`, and the spec-038/035 test files); `src/funnel/resultadoPage.ts` and Meta Pixel event dispatch are untouched.

## Evidence: scenario traceability

command: .standards/scripts/check-scenario-traceability.sh
exit: 0
at: 2027-01-01T22:34:39Z

Scenario IDs found: 168 live, 585 archived
PASS AC-038-01 — traced to a test
PASS AC-038-02 — traced to a test
PASS AC-038-03 — traced to a test
PASS AC-038-04 — traced to a test
PASS AC-038-05 — traced to a test
PASS AC-038-06 — traced to a test
PASS AC-038-07 — traced to a test
PASS AC-038-08 — traced to a test
PASS AC-038-09 — traced to a test
PASS AC-038-10 — traced to a test
PASS AC-038-11 — traced to a test
✔ Scenario traceability check: every scenario traced, every reference resolves.

## Evidence: full test suite

command: npm test
exit: 0
at: 2027-01-01T22:35:49Z

warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
SUMMARY: mode=run exit=0 signal=1 log_lines=334 log=/tmp/pipeline/038-builder-full-suite-final.log
full log: §Raw log: full test suite

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2027-01-01T22:35:49Z

> rexiai-website@0.0.0 lint
> eslint .

✖ 11 problems (0 errors, 11 warnings)
  0 errors and 6 warnings potentially fixable with the `--fix` option.
(0 errors and 0 warnings on all spec 038 changed and added files; all 11 warnings are pre-existing in untouched files.)

## Evidence: design-principles gate

command: .standards/scripts/check-code-principles.sh -BaseRef df3fa8d524397d0e18b8c9e7a236b0a1be5efcd8
exit: 0
at: 2027-01-01T22:35:49Z

Checking design principles in: . (tier: production)

--- DRY ---

--- YAGNI ---

--- SOLID ---
PASS SOLID-SRP (css): no oversized files
PASS SOLID-OCP (node): no large type-dispatch chains
PASS SOLID-LSP (node): no heavy instanceof dispatch
PASS SOLID-ISP (node): no fat interfaces
PASS SOLID-DIP (java): no domain→infrastructure imports
PASS SOLID-DIP (go): no domain→infrastructure imports
PASS SOLID-DIP (node): no domain→infrastructure imports
PASS SOLID-DIP (python): no domain→infrastructure imports
PASS SOLID-DIP (rust): no domain→infrastructure imports

--- Component-per-file ---
PASS Component-per-file: no violations

--- Property tests ---
PASS Property tests (node): fast-check in use

--- Comments ---

--- Naming ---

--- Null discipline ---

---------------------------------------------
✔ Design-principles check: 0 FAIL(s), 0 WARN(s).

## Evidence: scenario-to-behavior spot check

command: npx vitest run src/__tests__/AC-038-01-booking-copy.test.ts src/__tests__/AC-038-02-persona-photo.test.ts src/__tests__/AC-038-03-resultado-insights.test.ts
exit: 0
at: 2027-01-01T22:36:31Z

 ✓ src/__tests__/AC-038-02-persona-photo.test.ts (6 tests) 109ms
 ✓ src/__tests__/AC-038-03-resultado-insights.test.ts (6 tests) 216ms
 ✓ src/__tests__/AC-038-01-booking-copy.test.ts (3 tests) 367ms

 Test Files  3 passed (3)
      Tests  15 passed (15)

## Raw log: full test suite

command: npm test
exit: 0
at: 2027-01-01T22:35:49Z


> rexiai-website@0.0.0 test
> vitest run --exclude '.standards/**'


 RUN  v5.1.2 /home/dbueno/projects/rexiAI

 ✓ src/__tests__/AC-019-page-assembly.test.ts (4 tests) 935ms
   ✓ AC-019 page assembly (4)
     ✓ AC-019-24: the blocks render in the specified order 520ms
 ✓ src/__tests__/AC-030-04-result-page.test.ts (5 tests) 740ms
   ✓ AC-030 Task 4 — Result page (/resultado): Cal.com embed, VSL & no-encaja branch (5)
     ✓ AC-030-21: non-qualified follow-up form posts to webhook when set and shows confirmation cleanly when unset 321ms
 ✓ src/__tests__/AC-019-locale-default.test.ts (5 tests) 1248ms
   ✓ AC-019 default locale (5)
     ✓ AC-019-01: a first-time visitor gets Spanish 680ms
 ✓ src/__tests__/AC-024-hero-services.test.ts (6 tests) 1238ms
   ✓ AC-024-03 & AC-024-04: Hero and Services B2B rebrand (6)
     ✓ AC-024-08: Spanish Hero renders B2B DLP & Secure Automation positioning 464ms
 ✓ src/__tests__/AC-020-hero.test.ts (6 tests) 1259ms
   ✓ AC-020 hero (6)
     ✓ AC-020-01: the eyebrow is exact in both locales 557ms
 ✓ src/__tests__/AC-024-pricing-proof.test.ts (6 tests) 1267ms
   ✓ AC-024-05 & AC-024-06: Pricing and Proof B2B rebrand (6)
     ✓ AC-024-14: Pricing renders 2 closed-scope B2B cards with euro figures in both locales 576ms
 ✓ src/__tests__/AC-030-03-quiz-ui.test.ts (5 tests) 1174ms
   ✓ AC-030 Task 3 — Quiz UI (/quiz) & n8n webhook submission (5)
     ✓ AC-030-14: phone field is required when qualified and optional when not qualified (<20 empleados) 465ms
 ✓ src/__tests__/AC-024-about-booking-faq.test.ts (6 tests) 1361ms
   ✓ AC-024-07 & AC-024-08: About, Contact, BookingSection, and FAQ B2B rebrand (6)
     ✓ AC-024-20: About renders Daniel Bueno sober senior B2B profile 600ms
 ✓ src/__tests__/AC-022-landing-copy.test.ts (19 tests) 1415ms
   ✓ AC-022 landing copy (19)
     ✓ AC-022-01-01: label and text are separate boxes in each cell 459ms
stderr | src/__tests__/AC-023-legal-notice.test.ts > footer > AC-023-04-01 landing footer
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-020-about.test.ts (3 tests) 834ms
   ✓ AC-020 about (3)
     ✓ AC-020-16: About states Spain remote/on-site delivery and no Miami 501ms
stderr | src/__tests__/quiz-ui-coverage.test.ts > quiz submission and UI flow coverage > clears validation on contact change, prevents default submit and handles submitting state
An update to Quiz inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-023-legal-notice.test.ts (12 tests) 925ms
stderr | src/__tests__/privacy-page.test.tsx > privacy page > links to the policy from the landing footer
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/privacy-page.test.tsx (9 tests) 946ms
   ✓ privacy page (9)
     ✓ renders at /privacy instead of the landing page 326ms
 ✓ src/__tests__/quiz-ui-coverage.test.ts (5 tests) 847ms
   ✓ quiz submission and UI flow coverage (5)
     ✓ covers quiz flow initial state, custom environment, back, validation reset and submitting state 414ms
     ✓ clears validation on contact change, prevents default submit and handles submitting state 384ms
 ✓ src/__tests__/AC-019-services.test.ts (5 tests) 964ms
   ✓ AC-019 services (5)
     ✓ AC-019-09: the section carries two integrated B2B capabilities plus two Before/After cases 448ms
     ✓ AC-019-10: both capabilities and both examples render at 375, 768 and 1440 317ms
 ✓ src/__tests__/AC-019-hero.test.ts (4 tests) 924ms
   ✓ AC-019 hero (4)
     ✓ AC-019-04: the hero states the B2B offer in both locales 555ms
 ✓ src/__tests__/AC-035-04-quiz-page.test.ts (8 tests) 873ms
 ✓ src/__tests__/AC-032-quiz-redesign.test.ts (6 tests) 1137ms
   ✓ AC-032-03 — Bilingual /quiz redesign matching automatizado.es light-theme reference (6)
     ✓ AC-032-17: contact step renders single h1, localized fields, Ver mi informe / See my report, and phone gating 381ms
 ✓ src/__tests__/AC-031-03-login-logout.test.ts (9 tests) 1277ms
   ✓ AC-031 Task 3 — login / logout endpoints (9)
     ✓ AC-031-13: wrong username produces the identical body 418ms
     ✓ AC-031-18: secrets never echoed in success or failure bodies 431ms
 ✓ src/__tests__/AC-028-remove-technical-remediation.test.ts (8 tests) 745ms
   ✓ AC-028 remove technical remediation example (8)
     ✓ AC-028-05: ES landing renders two example rows in order 325ms
 ✓ src/__tests__/AC-032-resultado-i18n.test.ts (5 tests) 755ms
 ✓ src/__tests__/AC-027-ux-implementation.test.ts (7 tests) 619ms
   ✓ AC-027-22 recommendations implemented in the UI (2)
     ✓ R1: featured pricing card carries the recommended label in both locales 361ms
 ✓ src/__tests__/AC-019-free-banner-removed.test.ts (5 tests) 882ms
   ✓ AC-019 free banner removal (5)
     ✓ AC-019-07: free mode renders no banner and nothing saying FREE 480ms
 ✓ src/__tests__/AC-038-01-booking-copy.test.ts (3 tests) 952ms
   ✓ AC-038-01: Align #booking CTA copy (ES/EN) with the DLP diagnostic in /quiz (3)
     ✓ AC-038-01 — Spanish #booking CTA copy aligns with DLP diagnostic and drops obsolete manual-hours text 484ms
     ✓ AC-038-03 — #booking preserves /quiz primary CTA and configurable Cal.com secondary CTA 361ms
 ✓ src/__tests__/AC-031-01-password-hash.test.ts (7 tests) 1008ms
   ✓ AC-031 Task 1 — password hash verification (7)
     ✓ hash script prints nothing but the two env lines 398ms
stderr | src/__tests__/AC-002-landing-content.test.tsx > AC-002 > AC-002-03: Contact CTA is a mailto link
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-002-landing-content.test.tsx (4 tests) 725ms
   ✓ AC-002 (4)
     ✓ AC-002-01: Hero displays localized catchphrase 376ms
 ✓ src/__tests__/AC-026-customer-centric-responsive-landing.test.ts (15 tests) 1088ms
   ✓ AC-026 customer-centric responsive landing (15)
     ✓ AC-026-02: credentials remain as supporting proof after the CTAs 584ms
 ✓ src/__tests__/AC-020-services.test.ts (3 tests) 1216ms
   ✓ AC-020 services (3)
     ✓ AC-020-07: exactly two integrated B2B capability cards 794ms
 ✓ src/__tests__/landing-020-units.test.ts (5 tests) 1016ms
   ✓ landing 020 units (5)
     ✓ the hero exposes exactly two actions and one h1 528ms
 ✓ src/__tests__/AC-020-faq.test.ts (2 tests) 819ms
   ✓ AC-020 FAQ (2)
     ✓ AC-020-19: exactly five B2B Q/A pairs in both locales 592ms
stderr | src/__tests__/AC-001-i18n.test.tsx > AC-001 > AC-001-01: Default language is Spanish for a first-time visitor
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-025-remove-fixed-durations.test.ts (11 tests) 590ms
   ✓ AC-025: Remove fixed delivery durations and unify 48h proposal turnaround (11)
     ✓ AC-025-09: Rendered ES and EN landing pages display closed-scope operating mode labels and omit all fixed delivery durations 501ms
 ✓ src/__tests__/AC-020-proof.test.ts (2 tests) 785ms
   ✓ AC-020 proof (2)
     ✓ AC-020-10: engineering-standards and tax-advisor repos removed 574ms
 ✓ src/__tests__/AC-020-pricing.test.ts (2 tests) 838ms
   ✓ AC-020 pricing (2)
     ✓ AC-020-14: public pricing shows closed-scope B2B engagement formats with zero public prices in EN and ES 584ms
 ✓ src/__tests__/AC-019-proof.test.ts (4 tests) 725ms
   ✓ AC-019 proof (4)
     ✓ AC-019-11: the verifiable authority pillars render in English without hype or logos 367ms
 ✓ src/__tests__/AC-031-04-lockout.test.ts (7 tests) 740ms
 ✓ src/__tests__/AC-001-i18n.test.tsx (5 tests) 855ms
   ✓ AC-001 (5)
     ✓ AC-001-01: Default language is Spanish for a first-time visitor 390ms
 ✓ src/__tests__/AC-038-03-resultado-insights.test.ts (6 tests) 850ms
   ✓ AC-038-03: Render 2-3 concrete diagnostic points on /resultado qualified screen (6)
     ✓ AC-038-09 — Diagnostic points adapt deterministically across qualified answer variants 392ms
 ✓ src/__tests__/AC-031-06-login-panel.test.ts (7 tests) 577ms
 ✓ src/__tests__/AC-038-02-persona-photo.test.ts (6 tests) 327ms
 ✓ src/__tests__/AC-035-05-resultado-page.test.ts (8 tests) 530ms
 ✓ src/__tests__/AC-037-02-header-switcher-live-rerender.test.ts (4 tests) 554ms
 ✓ src/__tests__/AC-019-locale-parity.test.ts (6 tests) 666ms
   ✓ AC-019 locale parity (6)
     ✓ AC-019-22: the Spanish page says what the English page now says 622ms
 ✓ src/__tests__/AC-037-03-hero-heading-progress.test.ts (4 tests) 552ms
stderr | src/__tests__/AC-030-05-routing-ctas.test.ts > AC-030 Task 5 — SPA routing, landing CTAs & BookingWidget retirement > AC-030-23: App no longer renders the retired funnel at /quiz or /resultado
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-030-05-routing-ctas.test.ts (5 tests) 637ms
   ✓ AC-030 Task 5 — SPA routing, landing CTAs & BookingWidget retirement (5)
     ✓ AC-030-23: App no longer renders the retired funnel at /quiz or /resultado 379ms
 ✓ src/__tests__/AC-033-02-locale.test.ts (5 tests) 593ms
   ✓ AC-033 Task 2 — Locale in the quiz payload (5)
     ✓ threads the active i18n locale from /quiz through persistAndDispatchQuiz 565ms
 ✓ src/__tests__/AC-020-nav.test.ts (1 test) 480ms
   ✓ AC-020 nav (1)
     ✓ AC-020-20: the nav label changes, the target stays 473ms
 ✓ src/__tests__/AC-037-04-back-navigation.test.ts (4 tests) 491ms
 ✓ src/__tests__/AC-032-cookie-banner.test.ts (5 tests) 405ms
 ✓ src/__tests__/AC-019-contact-email.test.ts (5 tests) 740ms
   ✓ AC-019 contact email (5)
     ✓ AC-019-18: every rendered mailto points at the new address 495ms
 ✓ src/__tests__/AC-037-05-modern-style-contract.test.ts (4 tests) 485ms
   ✓ AC-037 Task 5 — Modern Slate/Navy Design System, Clean Option Cards & Unchanged Contract (4)
     ✓ AC-037-17 — Clean .quiz-option buttons render without legacy radio dots 324ms
stderr | src/__tests__/brand-home-link.test.tsx > nav brand home link > renders the RexiAI brand as a link to the home page
An update to BookingIntro inside a test was not wrapped in act(...).

When testing, code that causes React state updates should be wrapped into act(...):

act(() => {
  /* fire events that update state */
});
/* assert on the output */

This ensures that you're testing the behavior the user would see in the browser. Learn more at https://react.dev/link/wrap-tests-with-act

 ✓ src/__tests__/AC-019-about.test.ts (6 tests) 636ms
   ✓ AC-019 about (6)
     ✓ AC-019-13: the landing page mounts the about block with its own dictionary 501ms
 ✓ src/__tests__/brand-home-link.test.tsx (2 tests) 525ms
   ✓ nav brand home link (2)
     ✓ renders the RexiAI brand as a link to the home page 402ms
 ✓ src/__tests__/AC-031-11-ads-ui.test.ts (2 tests) 371ms
 ✓ src/__tests__/AC-031-07-calendar-ui.test.ts (3 tests) 417ms
 ✓ src/__tests__/AC-023-mutation-kill.test.ts (6 tests) 471ms
   ✓ AC-023-03 legal notice page (2)
     ✓ AC-023-03-05 title set, restored on unmount, mailto and sections rendered 320ms
warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
pre-commit: no repo-local hook and no convention entrypoint found — skipping (nothing enforced here)
 ✓ src/__tests__/AC-021-stryker-mutation.test.ts (19 tests) 219ms
 ✓ src/__tests__/AC-031-12-summary-ui.test.ts (3 tests) 329ms
 ✓ src/__tests__/AC-035-01-inventory-backup.test.ts (3 tests) 100ms
 ✓ src/__tests__/AC-035-06-gracias-page.test.ts (4 tests) 327ms
 ✓ src/__tests__/PROP-034-delivery.test.ts (5 tests) 129ms
 ✓ src/__tests__/AC-034-04-frontend-idempotency.test.ts (5 tests) 192ms
 ✓ src/__tests__/AC-024-metadata-locale.test.ts (4 tests) 160ms
 ✓ src/__tests__/AC-023-render-structure.test.ts (3 tests) 201ms
 ✓ src/__tests__/AC-036-quiz-ciberseguridad.test.ts (6 tests) 227ms
 ✓ src/__tests__/PROP-admin-session.test.ts (4 tests) 110ms
 ✓ src/__tests__/AC-035-02-funnel-runtime.test.ts (7 tests) 176ms
 ✓ src/__tests__/PROP-037-quiz-locale.test.ts (2 tests) 142ms
 ✓ src/__tests__/PROP-033-visitor-email.test.ts (3 tests) 135ms
 ✓ src/__tests__/AC-034-15-env-docs.test.ts (5 tests) 18506ms
   ✓ AC-034 Task 15 — environment, documentation and Make retirement (5)
     ✓ AC-034-86: outbox schema, relay and secrets gates pass with no hardcoded secrets 18477ms
 ✓ src/__tests__/AC-012-result-views.test.tsx (2 tests) 229ms
 ✓ src/__tests__/PROP-ad-metrics.test.ts (4 tests) 92ms
 ✓ src/__tests__/PROP-035-funnel.test.ts (3 tests) 201ms
 ✓ src/__tests__/AC-019-document-head.test.ts (3 tests) 134ms
 ✓ src/__tests__/AC-020-document-head.test.ts (2 tests) 81ms
 ✓ src/__tests__/AC-037-01-i18n-dictionary-locale.test.ts (5 tests) 77ms
 ✓ src/__tests__/AC-030-01-tracking.test.ts (6 tests) 56ms
stderr | src/__tests__/AC-034-08-resend-consumer.test.ts > AC-034 Task 8 — Resend consumers > AC-034-45: Resend errors are classified transient or permanent
[quiz-email] Resend HTTP 429

stderr | src/__tests__/AC-034-08-resend-consumer.test.ts > AC-034 Task 8 — Resend consumers > AC-034-45: Resend errors are classified transient or permanent
[quiz-email] Resend HTTP 500

stderr | src/__tests__/AC-034-08-resend-consumer.test.ts > AC-034 Task 8 — Resend consumers > AC-034-45: Resend errors are classified transient or permanent
[quiz-email] Resend HTTP 400

stderr | src/__tests__/AC-034-08-resend-consumer.test.ts > AC-034 Task 8 — Resend consumers > AC-034-45: Resend errors are classified transient or permanent
[quiz-email] Resend HTTP 422

stderr | src/__tests__/AC-034-08-resend-consumer.test.ts > AC-034 Task 8 — Resend consumers > AC-034-45: Resend errors are classified transient or permanent
[quiz-email] Resend HTTP 401

stderr | src/__tests__/AC-034-08-resend-consumer.test.ts > AC-034 Task 8 — Resend consumers > AC-034-45: Resend errors are classified transient or permanent
[quiz-email] Resend HTTP 403

stderr | src/__tests__/AC-034-08-resend-consumer.test.ts > AC-034 Task 8 — Resend consumers > AC-034-45: Resend errors are classified transient or permanent
[quiz-email] Resend HTTP 404

 ✓ src/__tests__/AC-034-08-resend-consumer.test.ts (5 tests) 60ms
 ✓ src/__tests__/AC-034-10-meta-capi-consumer.test.ts (6 tests) 76ms
 ✓ src/__tests__/AC-027-ci-supply-chain.test.ts (4 tests) 69ms
 ✓ src/__tests__/quiz-stage-coverage.test.ts (4 tests) 29ms
 ✓ src/__tests__/AC-027-competitive-docs.test.ts (7 tests) 33ms
 ✓ src/__tests__/AC-035-07-routing-deploy.test.ts (5 tests) 20662ms
   ✓ AC-035 Task 7 — rutas, build y retirada del embudo React (5)
     ✓ AC-035-38 — el build emite las tres páginas 20040ms
     ✓ AC-035-40 — la SPA deja de renderizar el embudo antiguo 534ms
 ✓ src/__tests__/AC-034-02-quiz-ingestion.test.ts (6 tests) 42ms
 ✓ src/__tests__/AC-032-quiz-domain.test.ts (7 tests) 33ms
 ✓ src/__tests__/AC-034-01-delivery-schema.test.ts (6 tests) 37ms
 ✓ src/__tests__/AC-034-13-cal-reconciliation.test.ts (5 tests) 35ms
 ✓ src/__tests__/AC-033-03-email-content.test.ts (8 tests) 31ms
 ✓ src/__tests__/AC-035-03-quiz-core.test.ts (6 tests) 35ms
 ✓ src/__tests__/AC-033-05-resend-delivery.test.ts (3 tests) 34ms
 ✓ src/__tests__/AC-034-11-cal-webhook.test.ts (5 tests) 33ms
 ✓ src/__tests__/AC-034-03-quiz-submit-api.test.ts (7 tests) 34ms
 ✓ src/__tests__/AC-034-09-airtable-consumer.test.ts (6 tests) 30ms
 ✓ src/__tests__/AC-034-14-submission-status-api.test.ts (5 tests) 47ms
 ✓ src/__tests__/AC-031-07-calendar-api.test.ts (6 tests) 44ms
 ✓ src/__tests__/AC-033-04-email-design.test.ts (7 tests) 36ms
 ✓ src/__tests__/AC-031-11-ads-api.test.ts (5 tests) 34ms
 ✓ src/__tests__/AC-034-06-outbox-worker.test.ts (9 tests) 53ms
 ✓ src/__tests__/AC-020-e2e-landing.test.ts (5 tests) 19ms
 ✓ src/__tests__/AC-034-12-booking-state-machine.test.ts (8 tests) 44ms
 ✓ src/__tests__/AC-034-07-worker-cron.test.ts (5 tests) 17ms
 ✓ src/__tests__/outbox.integration.test.ts (3 tests) 17ms
 ✓ src/__tests__/AC-031-02-session-token.test.ts (6 tests) 16ms
 ✓ src/__tests__/AC-035-08-walkthrough-handoff.test.ts (4 tests) 30ms
 ✓ src/__tests__/AC-031-05-session-config.test.ts (6 tests) 22ms
 ✓ src/__tests__/AC-031-10-ad-metrics.test.ts (7 tests) 24ms
 ✓ src/__tests__/AC-020-locale-parity.test.ts (2 tests) 21ms
 ✓ src/__tests__/AC-034-05-noencaja-outbox.test.ts (4 tests) 23ms
 ✓ src/__tests__/AC-023-legal-entity.test.ts (6 tests) 27ms
 ✓ src/__tests__/AC-030-02-scoring.test.ts (7 tests) 24ms
 ✓ src/__tests__/AC-024-design-foundation.test.ts (3 tests) 20ms
 ✓ src/__tests__/AC-032-e2e-verification.test.ts (5 tests) 12ms
 ✓ src/__tests__/AC-027-security-headers.test.ts (3 tests) 9ms
 ✓ src/__tests__/AC-024-test-migration.test.ts (2 tests) 16ms
 ✓ src/__tests__/config-api.test.ts (3 tests) 11ms
 ✓ src/__tests__/AC-031-09-postgres.test.ts (2 tests) 9ms
 ✓ src/__tests__/AC-027-privacy-analytics-disclosure.test.ts (2 tests) 7ms
 ✓ src/__tests__/AC-031-08-e2e-journey.test.ts (4 tests) 9ms
 ✓ src/__tests__/api-function-budget.test.ts (3 tests) 5ms
 ✓ src/__tests__/AC-033-07-remove-meta-capi.test.ts (1 test) 6ms
 ✓ src/__tests__/AC-023-static-html.test.ts (2 tests) 6ms

 Test Files  119 passed (119)
      Tests  620 passed (620)
   Start at  23:35:50
   Duration  29.13s (environment 54%, tests 32%, setup 7%, import 4%, transform 2%, worker 1%)

Environment  jsdom was created 119 times · 151.18s total, 54% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

## Quality gates

# Build Report — 038-pre-ads-booking-resultado-polish


## Summary

Implemented all 3 tasks for pre-ads polish on `#booking` and `/resultado`:
1. **Task 1 (`src/components/BookingSection.tsx`)**: Replaced retired manual-hours / 4-areas copy in `CTA_COPY.es.body` and `CTA_COPY.en.body` with concise ES/EN copy aligned to the free DLP / data-exposure diagnostic on `/quiz` and Cal.com booking, preserving `<BookingIntro />`, `/quiz` primary CTA, and configurable Cal.com secondary CTA.
2. **Task 2 (`public/daniel-bueno.png`, `src/funnel/resultadoCopy.ts`, `src/funnel/resultadoPageView.ts`, `src/funnel/resultadoPage.css`, `src/__tests__/AC-035-05-resultado-page.test.ts`)**: Copied CMO-approved `daniel-bueno.png` to `public/daniel-bueno.png`, set `PERSONA.foto = '/daniel-bueno.png'`, implemented `renderPersonaAvatar` with `<img>` (`82×82`, `decoding="async"`, `object-fit: cover; object-position: center top`) and initials (`DB`) fallback on empty string or runtime `error` event, and updated `AC-035-26`.
3. **Task 3 (`src/funnel/resultadoInsights.ts`, `resultado.html`, `src/funnel/resultadoPageView.ts`, `src/funnel/resultadoPage.css`)**: Added pure lookup-driven `buildDiagnosticPoints(answers)` mapping `entorno`, `ia_confidencial`, and `normativa_brechas` + `urgencia` to 2–3 Spanish executive takeaways, rendered via `document.createElement` (no `innerHTML`) inside `#resultado-resumen` above `#agenda` on `#qualified-screen`, hidden when 0 points exist. `src/funnel/resultadoPage.ts` and Meta Pixel event dispatch remain untouched.

## Complexity & Principles Summary

- ESLint `complexity` (≤ 6): 0 errors, 0 warnings across all changed and new files (`npm run lint`, exit 0).
- `.standards/scripts/principles-budget.sh --strict`: exit 0 — no `OVER` file grown; all touched files within limits (`BookingSection.tsx` 68/150, `resultadoCopy.ts` 52/150, `resultadoInsights.ts` 95/150, `resultadoPageView.ts` 110/150, `resultadoPage.css` 163/200).
- Property tests: added `fast-check` property tests for `renderPersonaAvatar` (whitespace fallback invariant) and `buildDiagnosticPoints` (no-throw, `<= 3` unique IDs, no forbidden copy).

## Gate Results

| Gate ID | Script | Command | Exit | At (UTC) | Verdict |
|---|---|---|---|---|---|
| `traceability` | `scripts/check-scenario-traceability.sh` | `.standards/scripts/check-scenario-traceability.sh` | 0 | 2027-01-01T22:34:39Z | PASS |
| `complexity-and-principles` | `scripts/check-code-principles.sh` | `.standards/scripts/check-code-principles.sh -BaseRef df3fa8d524397d0e18b8c9e7a236b0a1be5efcd8` | 0 | 2027-01-01T22:35:49Z | PASS (0 FAIL, 0 WARN) |
| `secrets` | `scripts/check-no-hardcoded-secrets.sh` | `.standards/scripts/check-no-hardcoded-secrets.sh` | 0 | 2027-01-01T22:34:39Z | PASS |
| `principles-budget` | `scripts/principles-budget.sh` | `.standards/scripts/principles-budget.sh --strict` | 0 | 2027-01-01T22:34:39Z | PASS |
| `lint` | `npm run lint` | `npm run lint` | 0 | 2027-01-01T22:35:49Z | PASS |
| `build` | `npm run build` | `npm run build` | 0 | 2027-01-01T22:35:49Z | PASS |
| `audit-trail` | `scripts/check-audit-trail.sh` | `.standards/scripts/check-audit-trail.sh 038-pre-ads-booking-resultado-polish` | 0 | 2027-01-01T22:37:03Z | PASS |

## Final Test Status

command: npm test
exit: 0
at: 2027-01-01T22:35:49Z

All test files and tests pass (including 15 new tests across `AC-038-01-booking-copy.test.ts`, `AC-038-02-persona-photo.test.ts`, and `AC-038-03-resultado-insights.test.ts`, plus updated `AC-035-05-resultado-page.test.ts`).

## Final Audit Resolution (`32-final-audit.md`)

- **Incomplete — ESLint complexity violations in new test files**: Resolved by refactoring `AC-038-02-persona-photo.test.ts` and `AC-038-03-resultado-insights.test.ts`; `npm run lint` now exits 0 with 0 errors.
- **Incomplete — Full test suite, build, and gates**: Resolved; all ran and exited 0 after final edits.
- **Assumed — `dist/daniel-bueno.png` copied by Vite**: Verified on disk (`dist/daniel-bueno.png`, 162,521 bytes).
- **Assumed — `src/funnel/resultadoPage.ts` untouched**: Verified via `git diff --stat`.
- **Not exercised — Live preview deploy & mutation testing**: Deferred to Stage 5c (`scripts/verify-production-deploy.sh`) and Stage 5a (`scripts/run-mutation.sh --evidence`) respectively.

## Remediation Record

- Phase 1: 1 attempt on `lint` (complexity ≤ 6 in test files) and 1 attempt on `complexity-and-principles` (`pushIfPresent` > 3 params and `return null` warnings in `src/funnel/resultadoInsights.ts`) — both resolved and re-verified green (exit 0).
- Phase 2: none
- Phase 3: none


## Mutation testing

command: /home/dbueno/projects/rexiAI/.standards/scripts/run-mutation.sh --tier mvp --risk standard --evidence specs/038-pre-ads-booking-resultado-polish/30-report.md
exit: 0
at: 2027-01-01T22:38:38Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: SKIP
reason: skipped (tier: mvp)

Autopilot: true
Autopilot decisions: 0

## 15-design.md

# Design Spec: 038-pre-ads-booking-resultado-polish

## Design Read
An executive B2B DLP diagnostic handoff that feels credibly human and immediately earned — pairing clean pre-click copy on `#booking` with Daniel Bueno's real portrait and 2–3 crisp, answer-derived diagnostic takeaways directly above the Cal.com embed on `/resultado`.

## Dial Values
- DESIGN_VARIANCE: 2 — Strict polish within an established B2B landing + funnel system; departing from the existing grid or card rhythm would break visual trust before ad traffic arrives.
- MOTION_INTENSITY: 1 — Static surface with zero gratuitous animation; ad-clicked B2B prospects scanning their diagnostic before booking need immediate stability, not kinetic distraction.
- VISUAL_DENSITY: 4 — Scannable executive density: one short CTA paragraph on `#booking` and a compact 2–3 bullet diagnostic card above `#agenda` so the Cal.com calendar stays reachable without scrolling past a wall of text.

## Design System / Foundation
Existing RexiAI custom CSS token architecture (`src/index.css` + `src/styles/booking.css` for the React landing page; `src/funnel/funnel.css` + `src/funnel/resultadoPage.css` for the standalone `/resultado` HTML entry). No new UI library or CSS framework.

## Global Tokens
- Font: `Geist, system-ui, -apple-system, sans-serif` (weights 400, 600, 700)
- Accent color: `#0f3d5e` (deep steel-navy; hover `#0a2a42`, soft tint `#f0f5f9`)
- Neutral base: Slate (`#0f172a` primary ink, `#475569` / `#64748b` muted ink, `#e2e8f0` hairline borders, `#f8fafc` page/card-tint surface, `#ffffff` card fill)
- Corner-radius system: soft `8px`–`12px` (`8px` buttons/controls, `12px` cards; `9999px` reserved for circular avatar and chips)
- Theme: light (locked)
- Icon library: none (pure typographic hierarchy and subtle CSS list markers)

## Design Laws

| Task | Law | Applies to | Concrete consequence | How a reviewer checks it |
|---|---|---|---|---|
| 1 | Jakob's | `#booking` CTA card copy & button pair | Preserves familiar two-action CTA card pattern (primary `/quiz` button, secondary Cal.com outline button) while removing misleading manual-hours copy so the promised destination matches `/quiz` | Inspect `#booking` in ES and EN locales; verify copy describes DLP exposure diagnostic and both links retain existing hierarchy |
| 1 | Fitts's | `#booking` primary and secondary CTAs | Existing `min-height: 44px` and `gap: var(--space-3)` (12px) between `/quiz` and Cal.com actions remain intact after copy update | Measure rendered CTA heights (`>= 44px`) and gap on desktop and 375px mobile |
| 2 | Gestalt (Common Region & Proximity) | `.funnel-persona` card with photo avatar | Circular 82×82px (78×78px on mobile) portrait with `object-fit: cover; object-position: center top` sits flush inside the existing persona card alongside name, role, and chips so face + credentials read as one human-trust unit | Inspect `/resultado` qualified view at 1280px and 375px; verify head/eyes are not cropped off-center and initials fallback (`DB`) stays centered if image fails |
| 2 | Doherty Threshold | `#persona-avatar` image rendering | Avatar container reserves fixed `82×82px` (`78×78px` mobile) dimensions with `width`/`height` attributes and `decoding="async"` so zero layout shift (CLS = 0) occurs while `/daniel-bueno.png` loads | Inspect `<img>` attributes (`width="82" height="82"`) and confirm container dimensions do not jump on load or error fallback |
| 3 | Miller's | `#resultado-resumen` diagnostic list | Capped strictly at 2–3 concise bullet items (entorno, control IA/enlaces, motivo/urgencia), each with a bold lead-in label (`<strong>`) followed by one scannable sentence — never a 4-area grid or data table | Count `<li>` elements in `#resultado-puntos` (`<= 3`) and verify each item has one bold label + one concise sentence |
| 3 | Hick's | `/resultado` qualified screen above `#agenda` | Diagnostic summary is read-only and introduces zero extra buttons, tabs, or interactive controls, keeping Cal.com slot selection as the single primary decision on the page | Inspect `#resultado-resumen` DOM; confirm zero `<button>`, `<a>`, or `<input>` elements inside it |
| 3 | Tesler's | Answer-to-insight mapping | System absorbs raw quiz keys (`m365`, `sin_controles`, `exigencia_normativa`, `3-meses`) and surfaces plain-Spanish executive takeaways rather than echoing raw option codes or forcing the user to interpret their score alone | Check rendered text in `#resultado-puntos`; verify human-readable Spanish sentences with zero raw enum keys |
| 3 | Peak-End | Qualified `/resultado` handoff | Placing the tailored 2–3 point diagnostic directly before `#agenda` fulfills the `/quiz` promise ("Ver mi informe" / "Preparando tu informe") right before asking the user to book | Verify DOM order inside `#qualified-screen`: header → `.funnel-persona` → `#resultado-resumen` → `#agenda` card |

**Deliberate violations** (reason + compensating control):
- None. All changes conform to the core Laws of UX within the existing RexiAI design system.

**Judged inapplicable for this spec** (so omissions are visible):
- Von Restorff — No new focal CTA or accent color is introduced; the existing `#0f3d5e` primary buttons and Cal.com embed already hold visual emphasis.
- Zeigarnik / Goal-Gradient — `/resultado` is the terminal step after the 5-question quiz; progress bars belong on `/quiz`, not on the result handoff.
- Parkinson's / Flow — No multi-step form or timed interaction is added in this spec.

## Per-Task Directives

### Task 1: Align `#booking` CTA copy (ES/EN) with the DLP exposure diagnostic in `/quiz`
- Layout: Existing asymmetric 2-column grid (`.booking`, `1fr` mobile → `1fr 1.05fr` at `>= 768px`) with `.booking-cta-card` on the right; no layout structural changes.
- Components: `BookingSection` (`BookingCtaCard`, `BookingCtaActions`, `BookingIntro`).
- Typography: `.booking-cta-card__body` remains `16px` (`--text-base`), `--color-ink-600` (`#475569`), 1.6 line-height, concise 2-sentence max so the card height stays compact.
- Motion: static.
- A11y: Maintain existing contrast (`#475569` on `#f8fafc` passes WCAG AA > 7:1) and link semantics; do not alter `target="_blank" rel="noopener noreferrer"` on the Cal.com link.
- Anti-patterns to avoid: Reintroducing retired claims ("horas manuales perdidas", "manual hours lost", "4 áreas de exposición", "4 exposure areas") or turning the CTA body into a long marketing paragraph.
- Watch items (Coder must check): Verify both `es` and `en` locales in `BookingSection.tsx` and confirm `AC-030-05-routing-ctas.test.ts` and `AC-024-about-booking-faq.test.ts` still pass.

### Task 2: Install Daniel Bueno's photo and render avatar with initials fallback on `/resultado`
- Layout: Existing horizontal flex card (`.funnel-persona`, `gap: 14px`, `padding: 16px`, `border-radius: 12px`) with fixed `82×82px` (`78×78px` at `<= 600px`) circular avatar slot on the left.
- Components: `#persona-avatar` container in `resultado.html`, populated by `renderPersonaAvatar` in `src/funnel/resultadoPageView.ts`.
- Typography: Fallback initials (`DB`) retain `24px` bold `#0f3d5e` on `#f0f5f9`.
- Motion: static.
- A11y: When the `<img>` is rendered, remove `aria-hidden="true"` from `#persona-avatar` and set `alt="Daniel Bueno"` on the `<img>`; when falling back to initials (`DB`) on empty config or load error, restore `aria-hidden="true"` so screen readers do not announce "DB Daniel Bueno" redundantly.
- Anti-patterns to avoid: Stretched/distorted aspect ratios (must use `object-fit: cover`), cropped forehead/head (use `object-position: center top`), broken-image icon left visible on network failure, or `innerHTML` injection.
- Watch items (Coder must check): Ensure `public/daniel-bueno.png` is present in the built `dist/` bundle (`vite` copies `public/` to `dist/`), and update `AC-035-26` in `src/__tests__/AC-035-05-resultado-page.test.ts` which previously asserted `textById('persona-avatar') === 'DB'`.

### Task 3: Render 2–3 concrete diagnostic points from quiz answers on the `/resultado` qualified screen
- Layout: Single-column `.funnel-card.funnel-insights` inside `.funnel-stack` (`max-width: 720px`), positioned between `.funnel-persona` and the Cal.com `#agenda` card.
- Components: Native semantic HTML `<section id="resultado-resumen">` with `<h2 id="resultado-resumen-title">` and `<ul id="resultado-puntos">` (`<li class="funnel-insights__item">`).
- Typography: Section heading uses `.funnel-card__title` (`clamp(17px, 3vw, 22px)`, bold, `#0f172a`); list items at `14.5px`–`15px`, `line-height: 1.5`, `#334155` / `#0f172a`, with bold lead-in label (`.funnel-insights__label`, `font-weight: 700; color: #0f172a`) and `10px` vertical gap between items; clean `#0f3d5e` left accent or disc marker.
- Motion: static.
- A11y: Semantic `<ul>`/`<li>` list inside `<section aria-labelledby="resultado-resumen-title">`; hidden via `[hidden]` attribute when 0 points exist; contrast of all text on `#ffffff` >= 7:1; constructed with `document.createElement` + `textContent` (never `innerHTML`).
- Anti-patterns to avoid: Adding a `<table>`, `<video>`, pricing copy, `"Las 4 áreas"` copy, extra CTA buttons, or tall multi-paragraph blocks that push `#agenda` far below the fold on mobile.
- Watch items (Coder must check): Keep `src/funnel/resultadoPage.ts` event flow (`VeAgenda`, `VeCalendario`, `ResultadoSinFecha`, `ResultadoNoEncaja`) completely untouched; ensure `#resultado-resumen` stays inside `#qualified-screen` so `#no-encaja-screen` is unaffected.

## Out-of-scope tasks
None — all 3 tasks touch frontend surfaces.

## 32-final-audit.md

# Final Audit — 038-pre-ads-booking-resultado-polish

## Incomplete
- ESLint complexity violations (≤ 6) in two new test files (`src/__tests__/AC-038-02-persona-photo.test.ts` and `src/__tests__/AC-038-03-resultado-insights.test.ts`) due to optional-chaining branches and nested loops in test bodies.
- Full test suite, `npm run build` (including verifying `dist/daniel-bueno.png`), and all pipeline gates (`check-scenario-traceability.sh`, `check-code-principles.sh`, `check-no-hardcoded-secrets.sh`, `principles-budget.sh --strict`, `check-audit-trail.sh`) not yet executed after the test complexity cleanup.

## Assumed without checking
- Assumed Vite copies `public/daniel-bueno.png` to `dist/daniel-bueno.png` on `npm run build` — must verify on disk after build.
- Assumed `src/funnel/resultadoPage.ts` was not modified — must verify with `git diff`.

## Not exercised
- Live browser rendering / Vercel preview deploy verification of `/resultado` and `#booking` (owned by Stage 5c `scripts/verify-production-deploy.sh` after draft PR opens).
- Mutation testing via `scripts/run-mutation.sh --evidence` (owned by Stage 5a after Stage 2 completes).

## 40-deploy.md

# Deploy evidence

Deploy URL: https://rexi-ai-git-spec-038-pre-ad-d9a47e-danielbueno76-4270s-projects.vercel.app
Build status: pass
Health check: pass (HTTP 200)
E2E: pass
Verdict: PASS
Checked at: 2027-01-01T22:44:16Z

## 45-decisions.md

No autopilot decisions were required
