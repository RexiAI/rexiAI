# 024 — B2B Cybersecurity DLP & Secure Automation Rebrand + UX/UI Upgrade

## Goal

Transform `rexi-ai.com` from a generalist Miami SMB landing page ("apps for plumbers, shops, and clinics") into a credible, high-trust Spanish B2B technical engineering firm focused on **Cybersecurity DLP (Microsoft 365)** and **Secure Process Automation**, paired with a deliberate **UX/UI upgrade** appropriate for B2B IT Directors, CISOs, DPOs, and CEOs (25–250 employees in Spain).

Source positioning and copy blueprint: `ADAPTACION-CIBER-AUTOMATIZACION.md`.

## Target Audience & Positioning

- **ICP:** B2B SMEs in Spain (25–250 employees) operating on Microsoft 365 and an internal ERP (distribution, industry, engineering, firms, B2B services).
- **Decision makers:** CEO / COO, IT Director, DPO.
- **Unifying thesis:** Security consultancies hand over an 80-page PDF and disappear; automation agencies build AI workflows with no controls or traceability. RexiAI combines 10+ years of banking/critical-systems engineering (Open Digital Services / Santander cybersecurity team, Grupo BME, Verisure España) with CISSP-certified technical leadership to lock down data in Microsoft 365 and automate critical internal processes without opening security gaps.
- **Domain:** Single domain (`rexi-ai.com`), Spanish-first (`es_ES`) with full `en` locale parity so all locale-parity checks remain green.

## Hard Constraints & Demolition List

1. **Remove 100% of legacy SMB/Miami positioning:**
   - Remove all references to Miami, plumbers, shops, salons, AI receptionist, `es_US`/`en_US` geographic focus.
   - Remove cheap freelancer price anchors (`desde 1.200 €`, `desde 600 €/mes`).
   - Remove the WhatsApp button from the Hero (keep only booking CTA + scroll-to-services CTA; corporate email / booking remain the B2B contact channels).
   - Remove the `tax-advisor` repo showcase and the "Todavía no hay logos de clientes: prefiero enseñarte el código" copy.
   - Remove informal personal bio noise ("aficionado al pádel", "mis clientes están en Miami").
2. **Strict NDA / Contractual Prohibition (CRITICAL):**
   - Never expose the technical partner's name, photo, or current employer anywhere in public copy, metadata, or code.
   - Only reference them as: *"práctica liderada junto a especialista certificado CISSP con experiencia en auditorías de entornos Microsoft"* (identity and credentials shared privately under NDA in the initial call).

## Content & Functional Scope (mapped to `LandingSections.tsx`)

Keep the existing React + Vite + Tailwind architecture and section cadence (`Hero` → `Services` → `Pricing` → `Proof` → `About` → `BookingSection` → `Faq` → `ContactSection`), updating content, card structures, metadata, and UX/UI:

1. **Metadata & Locale (`index.html`, `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`):**
   - Spanish (`es_ES`) primary title & meta description per `ADAPTACION-CIBER-AUTOMATIZACION.md §4.1`, with matching Open Graph tags and full English (`en`) parity.
2. **Hero:**
   - Eyebrow: `Ciberseguridad DLP · Automatización segura · Pymes B2B (España)`
   - H1: `Blindamos tus datos en Microsoft 365 y automatizamos tus procesos críticos.`
   - Subtext contrasting theoretical PDF consultancies and uncontrolled automation agencies with banking-grade M365 DLP audits, remediations, and automations.
   - Primary CTA: `Solicitar diagnóstico inicial (30 min)` → `#booking`.
   - Secondary CTA: `Ver servicios y precios` → `#services` (no WhatsApp button in Hero).
3. **Services:**
   - 2 integrated capability blocks (not a 6-item agency list):
     1. *Ciberseguridad & Prevención de Fuga de Datos (DLP / Microsoft 365)* — deliverable: prioritized technical diagnostic + executable remediation roadmap in 10 business days + optional implementation; backed by CISSP-certified leadership.
     2. *Automatización Segura de Procesos e Integración ERP* — custom software/automations on client infrastructure with clean code, traceability, and 100% client ownership.
   - **Before / After comparison** (3 B2B cases replacing the 4 plumber/salon examples): (1) Data control M365/DLP, (2) Technical remediation vs. unread PDF, (3) Operations & ERP automation.
4. **Pricing:**
   - 2 closed-scope cards (replacing setup + monthly retainer):
     1. *Diagnóstico DLP & Seguridad Microsoft 365 (Puerta de entrada)* — `3.000 € + IVA` (25–150 employees, 10 business days; custom quote for 250+).
     2. *Implantación DLP y/o Automatización a medida (Proyecto)* — `A medida (desde 7.500 € + IVA en implantación DLP completa)`, noting 1.500 € diagnostic credit when contracting implementation.
   - Footer note on optional quarterly/biannual automated DLP posture reviews (no heavy monthly retainer or unnecessary 24/7 SOC).
5. **Proof:**
   - Replace `tax-advisor` with 3 verifiable authority pillars:
     1. Critical systems engineering (+10 years): Open Digital Services (Grupo Santander — cybersecurity team), Grupo BME, Verisure España.
     2. CISSP-certified technical leadership (identity shared under NDA on the initial call).
     3. Legal transparency & full ownership: NDA + GDPR art. 28 data processing agreement from minute one; code, policies, and data stay in client accounts.
6. **About:**
   - Sober, senior B2B profile for Daniel Bueno (Fundador e Ingeniero de Software · RexiAI, España, Ingeniero de Telecomunicaciones — Universidad de Valladolid, Santander/BME/Verisure background, `info@rexi-ai.com`, `github.com/RexiAI`).
7. **BookingSection:**
   - B2B qualification call: `Reserva una sesión de diagnóstico inicial (30 min)`, 3-step flow (`1. Elige hueco` → `2. Revisamos tu entorno y prioridad` → `3. Recibes propuesta cerrada en 48 h`), and qualification guidance/fields (company, approximate employee count, Microsoft 365 usage).
8. **FAQ:**
   - 5 real B2B IT Director / CEO objections (credentials & NDA, difference vs. existing IT MSP, tenant/data ownership, why combine cybersecurity + automation, no 24/7 SOC / no ERP replacement).
9. **Tests:**
   - Update existing landing content/copy/locale-parity tests (e.g., `AC-002-landing-content`, `AC-019-*`, `AC-020-*`, `AC-022-landing-copy`) to assert the new B2B Spanish/English copy and remove assertions for deprecated Miami/plumber/WhatsApp-in-hero copy, while keeping full test suite green.

## UX/UI Improvements (Frontend Surface)

This is a **UI-surface redesign and repositioning** (requires a full design read in `15-design.md`). Do not just swap strings into the old SMB layout — elevate the visual and interaction design to match a senior B2B cybersecurity & software engineering consultancy:

- **Visual authority & tone:** Audit the current landing UI (`src/pages/LandingSections.tsx`, `src/components/*`, CSS/Tailwind theme) and upgrade typography, spacing, surface contrast, and visual hierarchy so a CISO, DPO, or CEO immediately perceives engineering rigor rather than a consumer/SMB template or generic dark-mode AI slop.
- **Scannable information architecture:**
  - Hero should pass the "5-second stranger test" with crisp typographic hierarchy, clear primary/secondary CTA contrast, and zero consumer clutter.
  - Services section should visually link the 2 integrated capabilities and present the 3-row Before/After comparison as a scannable, high-contrast structured comparison (mobile-friendly).
  - Pricing section should cleanly present the 2-card closed-scope model, visually distinguishing the entry-point diagnostic (`3.000 € + IVA`) from the custom implementation card, plus the posture-review callout.
  - Proof section should present the 3 verifiable engineering/compliance pillars (Santander/BME/Verisure, CISSP under NDA, RGPD art. 28 & client ownership) with restrained, authoritative visual hierarchy.
  - Booking section should make the 3-step diagnostic flow and B2B qualification context effortless to scan and complete.
  - FAQ should use accessible, clean disclosure/accordion ergonomics (native `<details>`/`<summary>` or accessible equivalent) with comfortable reading measure.
- **Accessibility & responsiveness:** Strong contrast (WCAG AA+), semantic landmarks/headings, keyboard navigation, reduced-motion respect, and clean mobile/tablet/desktop layouts.
