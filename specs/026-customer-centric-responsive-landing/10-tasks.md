# 026 — Tasks

Design: `15-design.md` (UI surface: landing page).

Risk: standard

## Task 1: Customer-centric hero copy and proof placement

Rewrite the hero in `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`, and `src/components/Hero.tsx` so the visitor's problem/outcome leads and RexiAI credentials become supporting evidence after the primary CTA.

Acceptance criteria:
- `es.hero.headline` and `en.hero.headline` express the buyer's problem/outcome and contain none of `Santander`, `BME`, `Verisure`, `CISSP`, `ex-`, `Especialistas`, `Specialists`.
- `es.hero.subtext` and `en.hero.subtext` address the buyer in second person (`tu`/`tus`, `your`), mention Microsoft 365, DLP, and closed scope (`alcance, precio y calendario cerrados` / `fixed scope, price, and schedule`), contain none of `Santander`, `BME`, `Verisure`, `CISSP`, `Especialistas en`, `Specialists in`, and contain no em-dash, en-dash, `€`, `$`, or `EUR`.
- `es.hero.eyebrow` and `en.hero.eyebrow` contain none of `Santander`, `BME`, `Verisure`, `CISSP`, `ex-`.
- `es.hero.proof` and `en.hero.proof` still contain the credentials (`Santander`, `BME`, `Verisure`, `CISSP`) and legal assurance (`NDA`, `RGPD` / `GDPR`, `28`).
- `src/components/Hero.tsx` renders `.hero-eyebrow`, `h1.hero-title`, `.hero-subtext`, `.hero-ctas`, then `.hero-proof` in DOM order (proof after the CTAs).
- Hero renders exactly two links: primary `href="#booking"` with class `hero-cta--primary`, secondary `href="#services"` with class `hero-cta--secondary`.

## Task 2: Customer-centric section and metadata copy

Rewrite the remaining landing copy in `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`, and synchronize `index.html` head metadata so sections lead with the buyer's situation while preserving verifiable facts and 025 invariants.

Acceptance criteria:
- `services.title` and `services.subtitle` are customer-first: they contain second-person buyer framing (`tu`/`tus` or `your`) and no `Especialistas en` / `Specialists in`. Capability ids stay `dlp-m365` and `secure-automation`; example ids stay `dlp-control`, `technical-remediation`, `erp-operations`.
- `services.capabilities[0]` keeps the DLP/Microsoft 365/Purview/CISSP facts; `services.capabilities[1]` keeps ERP and `100` ownership facts.
- `pricing.intro` contains second-person buyer framing (`tu` / `your`), `48`, and no `Especialistas en` / `Specialists in`; `pricing.diagnostic` and `pricing.implementation` keep closed-scope labels (`Solo lectura · Alcance cerrado` / `En producción · Alcance cerrado` and EN equivalents) and Purview / Google Workspace mentions.
- `proof`, `about`, `faq`, `contact`, and `booking` preserve all existing verifiable facts and constraints: proof pillars ids and Santander/BME/Verisure/CISSP/NDA/RGPD-art-28 mentions; about bio Valladolid/Open Digital Services/Santander/BME/Verisure/CISSP; FAQ exactly 5 items with required terms (`CISSP`, `NDA`, `28`, `Microsoft 365`, `tenant`, `DLP`, `SOC`, `ERP`); contact keeps corporate email and 24-hour wording; booking keeps 30-minute call and 48 h proposal turnaround.
- `es.head.description` and `en.head.description` open with the buyer's problem/outcome (contain second-person framing or buyer-outcome terms) and still contain `Microsoft 365`, `DLP`, and `CISSP`; `index.html` title/description/OG/Twitter metadata stays synchronized with `es.head`.
- ES/EN locales keep identical leaf shapes and every leaf is non-empty and translated (except shared identifiers); no leaf contains em-dash, en-dash, `€`, `$`, or `EUR`; no forbidden fixed delivery duration (`2 semanas`, `4-6 semanas`, `2 weeks`, `4-6 weeks`, `10 días laborables`, `10 business days`, `24 h`, `24 hours`).

## Task 3: Responsive layout and UX-law CSS

Update `src/App.css` and `src/index.css` so every landing section is responsive from 320 px to 1440+ px and satisfies the UX-law directives in `15-design.md`.

Acceptance criteria:
- Hero title uses a fluid `clamp(...)` font-size and no `@media` rule overrides `.hero-title` with a fixed font-size.
- No CTA rule (`.hero-cta--primary`, `.hero-cta--secondary`, `.pricing__cta`, `.contact__cta`) contains `white-space: nowrap`.
- Global/root CSS includes `img { max-width: 100%; height: auto; }` or equivalent `max-width: 100%` guard for media, and long text containers use `overflow-wrap: break-word` or `anywhere`.
- A mobile (`max-width: 640px` or equivalent) rule gives every interactive control (`.nav-link`, `.lang-btn`, `.about__link`, `.footer__link`) a minimum touch target of `44px` in both dimensions or height with adequate padding.
- Existing tokens in `src/index.css` remain intact (palette, radius, spacing); no inline `style=` attributes are added in TSX; `:focus-visible` outline, `prefers-reduced-motion` guard, skip link, and single light theme remain intact.
- `15-design.md` exists and names concrete consequences and review checks for at least Fitts, Hick, Miller, Jakob, Doherty, Proximity/Gestalt, Von Restorff, Serial Position, Peak-End, and Aesthetic-Usability.

## Task 4: Tests, acceptance coverage, and audit evidence

Update copy-pinning tests and add `AC-026` acceptance tests and E2E responsive checks.

Acceptance criteria:
- Existing tests that pin hero/section strings are updated to the new customer-centric copy while preserving their original scenario IDs: `AC-020-hero`, `AC-020-e2e-landing`, `AC-020-pricing`, `AC-020-services`, `AC-020-about`, `AC-020-faq`, `AC-020-document-head`, `AC-020-locale-parity`, `AC-022-landing-copy`, `AC-024-hero-services`, `AC-024-pricing-proof`, `AC-024-about-booking-faq`, `AC-024-metadata-locale`, `AC-024-design-foundation`, `AC-025-remove-fixed-durations`, and `tests/e2e/landing.e2e.ts`.
- A new Vitest file `src/__tests__/AC-026-customer-centric-responsive-landing.test.ts` contains one test per scenario `AC-026-01` … `AC-026-15` whose name includes the scenario ID, asserting the copy, CSS, and design-artifact criteria.
- `tests/e2e/landing.e2e.ts` checks viewports `320`, `375`, `768`, `1024`, `1440` for horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`) and hero CTA touch targets ≥44×44 px, and uses the new ES/EN headline/eyebrow constants.
- Full suite (`npm test`), lint (`npm run lint`), build (`npm run build`), and all pipeline gates (`traceability`, `complexity-and-principles`, `secrets`, `audit-trail`, `goal-contract`) pass.
- `25-verification.md` carries the five required `## Evidence:` blocks with `command:`, `exit:`, `at:` and raw output; `30-report.md` records gates and remediation (`none` if no remediation); `32-final-audit.md` exists with the three required sections.

## Open questions

None blocking. Copy wording is pinned by the acceptance tests above; if a wording adjustment is needed, update the locale and its test together while preserving the invariants.
