# 10 — Tasks: B2B Cybersecurity DLP & Secure Automation Rebrand + UX/UI Upgrade

Spec: `specs/024-b2b-dlp-automation-rebrand`
Informal spec: `specs/024-b2b-dlp-automation-rebrand/00-informal.md`
Copy blueprint: `ADAPTACION-CIBER-AUTOMATIZACION.md`
Design artifact: `specs/024-b2b-dlp-automation-rebrand/15-design.md`

## Hard Constraints (apply to every task)

- **Strict NDA / Contractual Prohibition:** Never expose the technical partner's name, photo, or current employer anywhere in `src/`, `index.html`, tests, or metadata. Only reference them via the approved phrasing (*"práctica liderada junto a especialista certificado CISSP con experiencia en auditorías de entornos Microsoft"* / English equivalent, with identity and credentials shared privately under NDA on the initial call). Only Daniel Bueno's verified prior employers (Open Digital Services / Grupo Santander, Grupo BME, Verisure España) may be named.
- **100% Legacy SMB/Miami Demolition:** Zero occurrences of `Miami`, `plomero`/`plumber`, `tienda`/`shop`, `salón`/`salon`, `clínica`/`clinic`, `recepcionista IA`/`AI receptionist`, `es_US`, `en_US`, `1.200`, `$1,200`, `600 €/mes`, `$600`, `tax-advisor`, `Todavía no hay logos`, `No client logos yet`, `pádel`/`padel`, or WhatsApp links in the Hero (`wa.me`).
- **Zero Em-Dash / En-Dash Rule:** Zero `—` (`U+2014`) or `–` (`U+2013`) characters anywhere in `index.html`, `src/i18n/locales/es.ts`, or `src/i18n/locales/en.ts`. Use regular hyphens (`-`) for ranges (e.g., `25-150`, `25-250`) and periods, commas, colons, or parentheses for clauses.
- **Currency & Locale:** Spanish (`es`, `es_ES`) is the default locale; English (`en`, `en_GB`) maintains exact structural and content parity. All public pricing figures use euros (`€`) in both locales (zero `$` signs).
- **Architecture:** Keep the existing React + Vite + plain CSS architecture (`src/index.css`, `src/App.css`, `src/components/BookingWidget.css`) and section order (`Hero` → `Services` → `Pricing` → `Proof` → `About` → `BookingSection` → `Faq` → `ContactSection`). Do not alter backend API contracts.

---

## Task 1: Upgrade CSS design tokens, typography, and B2B visual foundation

Files: `src/index.css`, `src/App.css`, `src/components/BookingWidget.css`
Acceptance scenarios: `20-acceptance/AC-024-01-design-foundation.md`

Acceptance criteria:
- `src/index.css` defines the locked B2B light-theme custom properties per `15-design.md §Global Tokens`: slate/zinc neutral ink and surface scale (`--color-ink-900: #0f172a`, `--color-ink-700: #334155`, `--color-ink-600: #475569`, `--color-ink-500: #64748b`, `--color-border-200: #e2e8f0`, `--color-surface-50: #f8fafc`, `--color-white: #ffffff`), deep steel-navy accent scale (`--color-accent: #0f3d5e`, `--color-accent-hover: #0a2a42`, `--color-accent-tint: #f0f5f9`, `--color-accent-border: #c9dae7`), semantic status tokens (`--color-green-600`, `--color-red-700`), structured corner-radius tokens (`--radius-sm: 6px`, `--radius-md: 8px`, `--radius-lg: 12px`), and typography scale tokens.
- Primary buttons (`.hero-cta--primary`, `.contact__cta`, `.booking-submit`, `.result-action`) use `--color-accent` (`#0f3d5e`) with `--color-white` text (contrast ≥ 4.5:1) and `--radius-md` (`8px`) rather than consumer `9999px` pill styling, with `:hover` transitioning to `--color-accent-hover` (`#0a2a42`).
- Every interactive control (`.hero-cta--primary`, `.hero-cta--secondary`, `.contact__cta`, `.booking-submit`, `.faq__summary`, `.nav-link`, `.lang-btn`) has a visible `focus-visible` ring (`2px solid var(--color-accent)`, `outline-offset: 2px`) and meets minimum touch-target height (`>= 44px` on primary/secondary CTAs, submit buttons, and FAQ summaries).
- All CSS transitions and animations respect `@media (prefers-reduced-motion: reduce)` (or are gated inside `@media (prefers-reduced-motion: no-preference)`), and no section flips to an inverted dark background mid-page.

---

## Task 2: Rebrand document head metadata and `es_ES` / `en` locale dictionaries

Files: `index.html`, `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`, `src/i18n/dictionary.ts`
Acceptance scenarios: `20-acceptance/AC-024-02-metadata-locale.md`

Acceptance criteria:
- `index.html` static `<title>`, `<meta name="description">`, `og:title`, `og:description`, `twitter:title`, and `twitter:description` match `es.head.title` (`RexiAI | Ciberseguridad DLP (Microsoft 365) y Automatización Segura para Empresas`) and `es.head.description` (`Auditorías de Prevención de Fuga de Datos (DLP) en Microsoft 365 y automatización de procesos internos para pymes B2B en España. Ingeniería con experiencia en Santander, BME y Verisure, junto a liderazgo técnico certificado CISSP.`).
- `index.html` sets `<html lang="es">`, `og:locale="es_ES"`, and `og:locale:alternate="en_GB"`; `es.head` sets `locale: 'es_ES'`, `alternate: 'en_GB'`, and `en.head` sets `locale: 'en_GB'`, `alternate: 'es_ES'`.
- `es.ts` and `en.ts` have identical object shapes and array lengths (`en` typed as `Dictionary`), with every translatable leaf translated (no untranslated English strings in `es`, no empty required strings).
- Neither `index.html`, `es.ts`, nor `en.ts` contains any demolished legacy term (`Miami`, `plomer`, `plumber`, `tienda`, `shop`, `salón`, `salon`, `clínica`, `clinic`, `recepcionista`, `receptionist`, `es_US`, `en_US`, `1.200`, `1,200`, `600 €/mes`, `$600`, `tax-advisor`, `wa.me`, `WhatsApp`, `pádel`, `padel`), any NDA-prohibited technical partner identity/employer, any `$` currency symbol, or any em-dash (`—`) / en-dash (`–`).

---

## Task 3: Rebrand Hero section and B2B CTA hierarchy

Files: `src/components/Hero.tsx`, `src/App.css`, `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`
Acceptance scenarios: `20-acceptance/AC-024-03-hero.md`

Acceptance criteria:
- `Hero.tsx` renders:
  - Eyebrow (`<p className="hero-eyebrow">`): ES `Ciberseguridad DLP · Automatización segura · Pymes B2B (España)` (with matching EN copy).
  - Single `<h1>` (`className="hero-title"`): ES `Blindamos tus datos en Microsoft 365 y automatizamos tus procesos críticos.` (with matching EN copy).
  - Subtext (`<p className="hero-subtext">`): contrasts theoretical PDF consultancies and uncontrolled automation agencies against banking-grade M365 DLP audits, remediations, and automations.
  - Exactly two CTAs inside `.hero-ctas`:
    1. Primary CTA (`a.hero-cta--primary`) linking to `#booking` with ES text `Solicitar diagnóstico inicial (30 min)`.
    2. Secondary outline CTA (`a.hero-cta--secondary`) linking to `#services` with ES text `Ver servicios y precios`.
- `Hero.tsx` and `dict.hero` contain zero WhatsApp CTA links, zero `whatsappUrl` keys, and zero `wa.me` URLs.
- Hero uses left-aligned or structured editorial B2B hierarchy on desktop with `max-width` reading measure, crisp spacing (`padding-top <= 96px` on desktop), and both CTAs meeting `min-height: 44px` without wrapping onto two lines at desktop widths.

---

## Task 4: Rebuild Services section with 2 integrated capabilities and 3 B2B Before/After cases

Files: `src/components/Services.tsx`, `src/App.css`, `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`
Acceptance scenarios: `20-acceptance/AC-024-04-services.md`

Acceptance criteria:
- `Services.tsx` renders section heading (`h2.section-title`: ES `Dos capacidades, un mismo criterio de ingeniería`) and subtitle (`p.services__subtitle`: ES `La seguridad sin ejecución es papel mojado. La automatización sin seguridad es una brecha abierta.`).
- Renders a 2-column responsive capability grid (`.capabilities-grid`, 1 column on mobile, 2 columns on desktop `>= 768px`) containing exactly 2 `<article className="capability-card">` blocks:
  1. `dlp-m365`: Ciberseguridad & Prevención de Fuga de Datos (DLP / Microsoft 365) — structured with title, problem solved (`whatItSolves`), concrete deliverable (`deliverable`, mentioning prioritized diagnostic + executable roadmap in 10 business days + optional implementation), and technical backing (`backing`, naming CISSP-certified specialist without exposing identity/employer).
  2. `secure-automation`: Automatización Segura de Procesos e Integración ERP — structured with title, problem solved (`whatItSolves`), and concrete deliverable (`deliverable`, mentioning custom software/automations on client infrastructure, clean code, traceability, 100% client ownership).
- Renders a structured 3-row Before/After comparison (`ol.examples` with exactly 3 `li.example-row` items, IDs `dlp-control`, `technical-remediation`, `erp-operations`):
  1. `Control de datos (M365 / DLP)`
  2. `Remediación técnica`
  3. `Operación y ERP`
- Each row keeps `.example-row__cell` as a grid/flex container with distinct visible `.example-row__label` (`antes`/`después` in ES, `before`/`after` in EN) and `.example-row__text` elements, plus an `aria-hidden="true"` arrow between Before and After.

---

## Task 5: Rebuild Pricing section with 2 closed-scope B2B cards and posture-review callout

Files: `src/components/Pricing.tsx`, `src/App.css`, `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`
Acceptance scenarios: `20-acceptance/AC-024-05-pricing.md`

Acceptance criteria:
- `Pricing.tsx` renders section heading (`h2.section-title`: ES `Alcance cerrado, sin sorpresas`) and top framing note (`p.pricing__intro`: ES `Trabajamos por proyecto cerrado, nunca por bolsas de horas opacas.`).
- Renders exactly 2 closed-scope cards inside `.pricing-block`:
  1. Entry-point card (`.pricing-cell.pricing-cell--featured`):
     - Badge/tag: `Puerta de entrada` (EN: `Entry point`)
     - Title: `Diagnóstico DLP & Seguridad Microsoft 365`
     - Price figure (`.pricing__figure` as one text node with NBSP before `€`): ES `3.000\u00A0€ + IVA` (EN: `€3,000 + VAT`)
     - Scope/duration note: 25-150 employees, delivery in 10 business days, custom quote for 250+ employees.
     - Deliverables summary: SharePoint, OneDrive, Teams, Exchange & AI exposure audit, executive prioritized report, budgeted remediation roadmap, and leadership/IT session.
  2. Implementation/Automation card (`.pricing-cell`):
     - Badge/tag: `Proyecto` (EN: `Project`)
     - Title: `Implantación DLP y/o Automatización a medida`
     - Price figure: ES `A medida` with anchor note stating `desde 7.500\u00A0€ + IVA` for full DLP implementation (EN: `Custom quote`, `from €7,500 + VAT`).
     - Deliverables summary: production Microsoft Purview configuration, anti-exfiltration controls, and/or secure ERP automations, explicitly stating the `1.500\u00A0€` (`€1,500`) diagnostic credit when contracting DLP implementation.
- Renders a dedicated footer callout (`.pricing__callout`) describing optional quarterly/biannual automated DLP posture reviews with no heavy monthly retainer and no unnecessary 24/7 SOC cost.
- Entry-point card is visually distinguished via a subtle `--color-accent` top border and `--color-accent-tint` surface shift (no neon glow, no dark inversion).

---

## Task 6: Rebuild Proof section with 3 verifiable authority pillars (strict NDA)

Files: `src/components/Proof.tsx`, `src/App.css`, `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`
Acceptance scenarios: `20-acceptance/AC-024-06-proof.md`

Acceptance criteria:
- `Proof.tsx` renders section heading (`h2.section-title`: ES `Por qué confiar el acceso a tus sistemas`) without any "no client logos yet" apology or `tax-advisor` repository link.
- Renders an ordered/structured list (`.proof__list`) of exactly 3 authority pillars (`.proof__pillar`, IDs `critical-systems`, `cissp-leadership`, `legal-ownership`), each with a concise heading (`h3.proof__pillar-title`) and factual description (`p.proof__pillar-body`):
  1. **Ingeniería de sistemas críticos (+10 años):** explicitly cites Open Digital Services (Grupo Santander, equipo de ciberseguridad), Grupo BME (Bolsas y Mercados Españoles), and Verisure España.
  2. **Liderazgo técnico certificado CISSP:** cites technical leadership alongside a CISSP-certified specialist experienced in auditing Microsoft environments, explicitly noting that full identity and credentials are shared under NDA on the initial call. Never exposes the partner's personal name, photo, or current employer.
  3. **Transparencia legal y propiedad total:** cites NDA and GDPR art. 28 data processing agreement from minute one, with code, policies, and data always staying in client accounts.
- No invented client logos, no fabricated metrics/percentages, and no external `tax-advisor` anchor.

---

## Task 7: Update About and Contact sections for senior B2B engineering positioning

Files: `src/components/About.tsx`, `src/components/ContactSection.tsx`, `src/App.css`, `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`
Acceptance scenarios: `20-acceptance/AC-024-07-about-contact.md`

Acceptance criteria:
- `About.tsx` renders Daniel Bueno's sober B2B profile:
  - Name: `Daniel Bueno`
  - Role: `Fundador e Ingeniero de Software · RexiAI` (EN: `Founder & Software Engineer · RexiAI`)
  - Location: `España (trabajo en remoto y sesiones presenciales bajo proyecto)` (EN equivalent)
  - Bio: cites Telecommunications Engineering degree (Universidad de Valladolid), +10 years in critical/regulated software environments (Open Digital Services / Banco Santander cybersecurity team, Grupo BME, Verisure España), leadership of automation & technical remediation in RexiAI, and collaboration with CISSP-certified technical leadership in audit & DLP.
  - Contact links: `mailto:info@rexi-ai.com` and `https://github.com/RexiAI` (`github.com/RexiAI`).
  - Zero references to padel, Miami, or the technical partner's name/employer.
- `ContactSection.tsx` renders a B2B corporate email fallback CTA (`mailto:info@rexi-ai.com`) with sober B2B copy (no "Cuéntame qué está roto" SMB framing), using `--color-accent` button styling and `min-height: 44px`.

---

## Task 8: Upgrade BookingSection (B2B qualification flow) and FAQ (5 B2B objections with native `<details>`)

Files: `src/components/BookingSection.tsx`, `src/components/BookingIntro.tsx`, `src/components/BookingSteps.tsx`, `src/components/Faq.tsx`, `src/App.css`, `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`
Acceptance scenarios: `20-acceptance/AC-024-08-booking-faq.md`

Acceptance criteria:
- `BookingSection` renders:
  - Heading (`h2.booking__title`): ES `Reserva una sesión de diagnóstico inicial (30 min)` (EN equivalent).
  - B2B narrative explaining there is no generic sales pitch — in 30 minutes we review the Microsoft 365 environment, DLP risks, or internal process to automate and determine closed-scope fit.
  - 3-step ordered list (`ol.booking-steps`) with ES steps: `Elige hueco`, `Revisamos tu entorno y prioridad`, `Recibes propuesta cerrada en 48 h` (with EN equivalents; both free and paid modes use consistent B2B language with zero `$1,200` / `600 €/mes` references).
  - Scannable B2B qualification guidance block (`.booking-qualification`) rendered in `BookingIntro`/`BookingSteps` stating the 3 details to have ready for the call (company name, approximate employee count, and whether they operate on Microsoft 365) without altering the `/api/bookings` or `/api/checkout` request schema.
- `Faq.tsx` renders exactly 5 B2B Q&A items (`id`s: `credentials-nda`, `existing-it-provider`, `tenant-data-ownership`, `why-combine-dlp-automation`, `no-soc-no-erp-replacement`):
  1. Who accesses systems & credentials (NDA, GDPR art. 28, banking/cyber engineering + CISSP specialist signing audit deliverable).
  2. Difference vs. existing Microsoft 365 IT provider (day-to-day MSP vs. independent DLP, critical permissions, and advanced automation review).
  3. Tenant & data ownership (everything stays in client M365 tenant and infrastructure; zero copies retained; temporary access revocable immediately).
  4. Why combine cybersecurity + automation (uncontrolled AI/scripts create leaks; audits without remediation code leave gaps open).
  5. No 24/7 SOC or ERP replacement required (works on existing M365 and ERP with no traumatic migrations or oversized retainers).
- Each FAQ item uses native semantic `<details className="faq__item">` with `<summary className="faq__summary">` (keyboard-accessible, `min-height: 44px`, comfortable `max-width: 72ch` reading measure, crisp expand/collapse indicator) and `<p className="faq__answer">`. No invented SLA percentages or unlisted prices.

---

## Task 9: Migrate landing acceptance, copy, and locale-parity tests to B2B spec

Files: `src/__tests__/landing-harness.ts`, `src/__tests__/AC-002-landing-content.test.tsx`, `src/__tests__/AC-019-*.test.ts`, `src/__tests__/AC-020-*.test.ts`, `src/__tests__/AC-022-landing-copy.test.ts`, `tests/e2e/landing.e2e.ts`, and new `src/__tests__/AC-024-*.test.tsx` / `.test.ts`
Acceptance scenarios: `20-acceptance/AC-024-09-test-migration.md`

Acceptance criteria:
- All `AC-024-01` through `AC-024-27` acceptance scenarios have corresponding Vitest tests with exact scenario IDs in test names.
- Existing landing tests (`AC-002-landing-content.test.tsx`, `AC-019-about.test.ts`, `AC-019-booking-money-story.test.ts`, `AC-019-document-head.test.ts`, `AC-019-hero.test.ts`, `AC-019-locale-default.test.ts`, `AC-019-locale-parity.test.ts`, `AC-019-proof.test.ts`, `AC-019-services.test.ts`, `AC-020-about.test.ts`, `AC-020-document-head.test.ts`, `AC-020-e2e-landing.test.ts`, `AC-020-faq.test.ts`, `AC-020-hero.test.ts`, `AC-020-locale-parity.test.ts`, `AC-020-pricing.test.ts`, `AC-020-proof.test.ts`, `AC-020-services.test.ts`, `AC-022-landing-copy.test.ts`, `landing-harness.ts`, `tests/e2e/landing.e2e.ts`) are updated to reflect the B2B DLP & Secure Automation rebrand while preserving their archived scenario IDs so `check-scenario-traceability.sh` passes both Check 1 and Check 2.
- `ALLOWED_AMOUNTS` in `src/__tests__/landing-harness.ts` is updated to the B2B public euro figures (`3.000\u00A0€`, `7.500\u00A0€`, `1.500\u00A0€` for ES; `€3,000`, `€7,500`, `€1,500` for EN).
- `npm test`, `npm run lint`, and `npm run build` exit 0 with zero failures.

---

## Open Questions for Human Review (non-blocking)

1. **Booking form qualification inputs vs. guidance callout:** `BookingSection` currently posts `{ date, slot, hours, email, name }` to `/api/bookings` and `/api/checkout`. Task 8 adds a clear B2B qualification guidance callout (company, approximate headcount, Microsoft 365 usage) so the existing backend booking API contract stays untouched. Do you want dedicated optional form fields wired through the backend API & operator email in a follow-up spec, or is the upfront qualification callout sufficient for now?
2. **English alternate locale code:** `es_US`/`en_US` are removed per the demolition list. Task 2 sets `og:locale="es_ES"` and `og:locale:alternate="en_GB"` (European English, euro pricing in both locales). Confirm `en_GB` is preferred over `en` / `en_US`.
