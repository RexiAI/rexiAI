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
