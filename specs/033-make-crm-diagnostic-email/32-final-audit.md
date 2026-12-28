# 32 — Final audit: 033-make-crm-diagnostic-email

## Incomplete

None.

## Assumed without checking

- AC-033-38 wording says the Meta Pixel init/`PageView` and noscript image "remain" in `index.html`. In this repo the browser pixel is consent-gated and lives in `src/domain/metaPixelLoader.ts` (`fbq('init', ...)`, `fbq('track', 'PageView')`), while `AC-030-01` pins `index.html` to never load Meta Pixel unconditionally. Assumed the scenario means "do not regress the browser pixel and front-end Meta events": the loader, `InitiateCheckout`, `VeCalendario`, the `index.html` noscript block and the absence of `CompleteRegistration` in browser code were verified and left untouched.
- Task 3 names a default sender `RexiAI <info@rexi-ai.com>` while Task 5 names `RESEND_FROM || EMAIL_FROM || onboarding@resend.dev`. Implemented the Task 5 configuration contract (existing `readResendConfig` default `onboarding@resend.dev`), using `RESEND_FROM`/`EMAIL_FROM` when set as the scenarios require.
- Non-qualified visitor email renders the same summary shell with the real `0 €` cost and localized non-commercial reason heading/body; no booking CTA or invented figure was added.
- AC-033-37 requires the README to describe the new flow; wording "Make receives quiz leads and is the CRM/Meta orchestrator" plus "Resend sends the operator quiz notice and the visitor diagnostic email" satisfies it.
- A pre-existing stale test ID `AC-030-26` in `src/__tests__/AC-030-05-routing-ctas.test.ts` (absent from the archived spec 030) made the traceability gate fail against the base commit. The test description was renamed to drop the nonexistent scenario ID; no behavior changed. Recorded as an out-of-scope fix needed to unblock the traceability gate.

## Not exercised

- Live Resend or Make HTTP endpoints and a Vercel production deploy were not called; delivery paths are covered with fetch doubles.
- Real email-client rendering (Gmail dark mode, Outlook table quirks) was not visually inspected; compatibility is asserted through deterministic HTML string checks.
- Browser E2E and real Meta Pixel network firing were not run; the pixel/events were verified statically and via existing unit coverage (`AC-030-01`).
