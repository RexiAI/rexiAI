# Deploy evidence

Deploy URL: https://www.rexi-ai.com
Build status: pass
Health check: pass (HTTP 200)
E2E: pass
Verdict: PASS
Checked at: 2026-12-25T10:25:10Z

## E2E evidence (tests/e2e/landing.e2e.ts, AC-020-23..27)

- Production https://www.rexi-ai.com (merge commit 7184ca9, Vercel production deployment 8841483394 state success): exit 0, `AC-020-23…27 PASSED` at 2026-12-25T10:24:36Z. Security headers observed live: CSP `frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self' https://checkout.stripe.com`, HSTS `max-age=63072000`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`.
- Preview https://rexi-17imy2di2-danielbueno76-4270s-projects.vercel.app (PR head cbf317a, behind Vercel Deployment Protection): exit 0, `AC-020-23…27 PASSED` at 2026-12-25T10:25:04Z, reached with `?x-vercel-protection-bypass=<VERCEL_AUTOMATION_BYPASS_SECRET>&x-vercel-set-bypass-cookie=true`. With `x-vercel-set-bypass-cookie=samesitenone` the headless Chrome journey times out waiting for the hero (root cause of the earlier failed attempt); without a bypass the preview answers 302 to Vercel SSO.
- Stage 5c note: run manually after the Phase 2 budget stop; the pipeline's verify-production-deploy.sh has no Deployment Protection bypass support (follow-up spec for .standards).
