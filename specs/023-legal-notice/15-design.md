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
