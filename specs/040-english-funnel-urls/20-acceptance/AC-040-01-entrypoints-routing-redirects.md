# AC-040-01: HTML entrypoints, Vite build inputs, dev/preview routes, and Vercel 301 redirects

## AC-040-01 — English HTML entrypoints exist and load English funnel scripts
Given the repository root
When inspecting the static funnel HTML entrypoints
Then `result.html` exists and contains `<script type="module" src="/src/funnel/resultPage.ts"></script>`
And `thank-you.html` exists and contains `<script type="module" src="/src/funnel/thankYouPage.ts"></script>`
And `resultado.html` and `gracias.html` no longer exist at the repository root
And both HTML files preserve `<meta name="robots" content="noindex" />` and existing DOM root IDs (`#resultado-app`, `#gracias-app`)

## AC-040-02 — Vite build emits English funnel HTML files
Given `vite.config.ts` with multi-page `rollupOptions.input`
When inspecting `vite.config.ts` and running `vite build`
Then `vite.config.ts` references `result.html` and `thank-you.html` and does not reference `resultado.html` or `gracias.html`
And `dist/index.html`, `dist/quiz.html`, `dist/result.html`, and `dist/thank-you.html` exist
And `dist/resultado.html` and `dist/gracias.html` do not exist

## AC-040-03 — Dev/preview route resolver maps canonical English and legacy Spanish funnel URLs
Given `src/funnel/routes.ts`
When resolving `/result`, `/result/`, `/thank-you`, `/thank-you/`, `/resultado`, `/resultado/`, `/gracias`, and `/gracias/`
Then `/result`, `/result/`, `/resultado`, and `/resultado/` resolve to `/result.html`
And `/thank-you`, `/thank-you/`, `/gracias`, and `/gracias/` resolve to `/thank-you.html`
And `resolveFunnelRequestUrl('/result?utm_source=meta')` returns `/result.html?utm_source=meta`
And `resolveFunnelRequestUrl('/thank-you?ref=cal')` returns `/thank-you.html?ref=cal`
And unknown routes such as `/` and `/login` continue to return `null`

## AC-040-04 — Vercel config defines permanent 301 redirects from legacy Spanish routes to English routes
Given `vercel.json`
When parsing its `redirects` array
Then it contains `{ "source": "/resultado", "destination": "/result", "permanent": true }`
And it contains `{ "source": "/gracias", "destination": "/thank-you", "permanent": true }`
And it does not contain any redirect with `"source": "/result"` or `"destination": "/resultado"`

## AC-040-05 — Vercel cleanUrls, security headers, and rewrites remain intact
Given `vercel.json`
When inspecting top-level routing and header configuration
Then `cleanUrls` is `true` and `trailingSlash` is `false`
And all security headers on `/(.*)` and `/login` remain present
And API and legal rewrites (`/api/submissions/:id`, `/api/admin/:path*`, `/privacy`, `/privacidad`, `/legal`, `/aviso-legal`, `/(.*)`) remain unchanged
