# Final Audit: 024-b2b-dlp-automation-rebrand

Pre-implementation audit baseline (recorded before the first code edit; every entry will be resolved or justified in `30-report.md`).

## Incomplete

- Task 1: Upgrade CSS design tokens, typography, and B2B visual foundation (`src/index.css`, `src/App.css`, `src/components/BookingWidget.css`).
- Task 2: Rebrand document head metadata (`index.html`) and `es_ES` / `en_GB` locale dictionaries (`src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`).
- Task 3: Rebrand `Hero.tsx` and B2B CTA hierarchy (remove WhatsApp CTA, add `#services` secondary CTA).
- Task 4: Rebuild `Services.tsx` with 2 integrated B2B capabilities and 3 B2B Before/After cases.
- Task 5: Rebuild `Pricing.tsx` with 2 closed-scope B2B cards (`3.000 € + IVA` featured diagnostic, `A medida` / `desde 7.500 € + IVA` + `1.500 €` credit) and posture-review callout.
- Task 6: Rebuild `Proof.tsx` with 3 verifiable authority pillars (strict NDA, zero `tax-advisor`, zero apology intro).
- Task 7: Update `About.tsx` and `ContactSection.tsx` for senior B2B engineering positioning.
- Task 8: Upgrade `BookingSection` / `BookingSteps` (B2B qualification callout) and `Faq.tsx` (5 B2B objections with native `<details>`/`<summary>`).
- Task 9: Add `AC-024-01`..`AC-024-27` acceptance tests and migrate legacy landing tests (`AC-002-*`, `AC-019-*`, `AC-020-*`, `AC-022-*`, `landing-harness.ts`, `tests/e2e/landing.e2e.ts`).

## Assumed without checking

- Whether `Privacy.css` or legal pages reference legacy `--color-zinc-*` CSS custom properties — checked: `Privacy.css` does reference `--color-zinc-{900,600,500,200}`, so `src/index.css` must keep compatibility aliases pointing to the new `--color-ink-*` / `--color-border-200` tokens.
- Whether any other files outside `src/components/` or `src/i18n/` reference `dict.hero.whatsappUrl`, `dict.services.offer`, `dict.pricing.setup`, `dict.proof.items[0].href`, etc. — to be verified by TypeScript (`tsc -b`) and full test suite.
- Whether `check-scenario-traceability.sh`, `check-code-principles.sh`, `check-no-hardcoded-secrets.sh`, and `check-audit-trail.sh` pass after all 9 tasks.

## Not exercised

- `npm test` (baseline running; post-implementation run pending).
- `npm run lint`, `npm run format:check`, `npm run build` (post-implementation runs pending).
- `.standards/scripts/check-scenario-traceability.sh --spec 024-b2b-dlp-automation-rebrand`.
- `.standards/scripts/check-code-principles.sh` and `.standards/scripts/check-no-hardcoded-secrets.sh`.
- `.standards/scripts/check-audit-trail.sh 024-b2b-dlp-automation-rebrand`.
