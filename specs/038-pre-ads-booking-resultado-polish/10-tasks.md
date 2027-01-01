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
