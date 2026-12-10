# 023 — Legal notice: tasks

Grounding: `src/content/legalEntity.ts` (LEGAL_ENTITY from VITE_LEGAL_* with
placeholder fallbacks), `src/pages/routing.ts` (`isPrivacyPath`), `src/App.tsx`
(route switch), `src/components/Footer.tsx`, `src/i18n/locales/{es,en}.ts`,
`index.html` (SPA shell, `<div id="root">`), `vercel.json` (rewrite all → index.html),
`src/__tests__/privacy-page.test.tsx` (test pattern).

## Task 1 — Legal identity defaults
- `LEGAL_ENTITY.name` falls back to `Daniel Bueno Pacheco` when `VITE_LEGAL_NAME` is unset/blank (replaces `«NOMBRE Y APELLIDOS»`).
- `LEGAL_ENTITY.address` falls back to `Calle Beira 54, 37008 Salamanca, España` when `VITE_LEGAL_ADDRESS` is unset/blank.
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
- `index.html` contains the literal text `Daniel Bueno Pacheco` outside `#root` JS rendering (e.g. a `<noscript>` block or static footer inside `<body>`), with a link to `/legal`, so a non-JS crawler reads it on every route (all routes are served index.html by `vercel.json`).
- A test reads `index.html` from disk and asserts the literal and the `/legal` href.

## Open questions (non-blocking; defaults chosen)
- Route slug: chose `/legal` canonical + `/aviso-legal` alias (mirrors `/privacy` + `/privacidad`).
- NIF: omitted until owner sets `VITE_LEGAL_NIF` in Vercel. Owner to supply.
- Name/address hardcoded as fallbacks though personal data was previously kept out of git per `legalEntity.ts` comment; the informal spec states them explicitly, so they go in source. Owner confirm.
