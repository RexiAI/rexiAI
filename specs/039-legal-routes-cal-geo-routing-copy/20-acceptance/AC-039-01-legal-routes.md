# AC-039-01: Legal Routes HTTP 200 in Production and Local Preview

## AC-039-01 — Vercel config rewrites all legal paths to `/index.html`
Given `vercel.json` in the repository root
When inspecting its `rewrites` array
Then explicit rewrite rules map `/privacy`, `/privacidad`, `/legal`, and `/aviso-legal` to `/index.html`
And `/api/submissions/:id` and `/api/admin/:path*` rewrites remain intact ahead of SPA rewrites.

## AC-039-02 — Local Vite funnel route resolver maps legal paths to `/index.html`
Given `resolveFunnelRequestUrl(url)` in `src/funnel/routes.ts`
When called with `/privacy`, `/privacidad`, `/legal`, `/aviso-legal`, `/aviso-legal/`, and `/legal?lang=en`
Then each call returns `/index.html` (preserving `?lang=en` when present)
And `/quiz`, `/resultado`, `/result`, and `/gracias` continue mapping to `/quiz.html`, `/resultado.html`, `/resultado.html`, and `/gracias.html`.

## AC-039-03 — SPA renders `<Privacy />` on `/privacy` and `/privacidad`
Given the SPA renders at `window.location.pathname = '/privacy'` or `'/privacidad'` (with or without a trailing slash)
When `App` mounts
Then it renders the Privacy page with its `<h1>` heading and does not render the Landing page.

## AC-039-04 — SPA renders `<LegalNotice />` on `/legal` and `/aviso-legal`
Given the SPA renders at `window.location.pathname = '/legal'` or `'/aviso-legal'` (with or without a trailing slash)
When `App` mounts
Then it renders the Legal Notice page with its `<h1>` heading and does not render the Landing page.
