# UX Implementation Traceability

Source report: `docs/competitive-ux/03-competitive-report.md`. Design contract: `specs/027-security-ux-competitive-review/15-design.md`. Tests: `src/__tests__/AC-027-ux-implementation.test.tsx` (IDs AC-027-22, AC-027-23, AC-027-24) and `src/__tests__/AC-027-competitive-docs.test.ts`.

## Strategic recommendations

| ID  | Recommendation                                                                                      | Priority                           | Status                                                                                                                                                 | Changed paths                                                                                   | Test IDs             |
| --- | --------------------------------------------------------------------------------------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------- | -------------------- |
| R1  | Mark the diagnostic as the recommended starting point                                               | P1 (Impact: High / Effort: Low)    | Implemented                                                                                                                                            | `src/components/Pricing.tsx`, `src/App.css`, `src/i18n/locales/en.ts`, `src/i18n/locales/es.ts` | AC-027-22, AC-027-24 |
| R2  | Close the FAQ with a single booking ask                                                             | P1 (Impact: High / Effort: Low)    | Implemented                                                                                                                                            | `src/components/Faq.tsx`, `src/App.css`, `src/i18n/locales/en.ts`, `src/i18n/locales/es.ts`     | AC-027-22, AC-027-24 |
| R3  | Raise footer legal links to 44 px touch targets                                                     | P2 (Impact: Medium / Effort: Low)  | Implemented                                                                                                                                            | `src/App.css`                                                                                   | AC-027-23            |
| R4  | Publish verifiable proof: named credentials and an anonymised engagement outline released under NDA | P2 (Impact: High / Effort: Medium) | Deferred — needs an owner decision on what credentials and engagement detail may be disclosed; follow-up spec after that decision. P2, not Priority 1. | none                                                                                            | none                 |
| R5  | Start a short technical notes series on Purview DLP and secure automation                           | P3 (Impact: Medium / Effort: High) | Deferred — new content program and balance shift needing explicit approval; follow-up spec. P3, not Priority 1.                                        | none                                                                                            | none                 |

## Current-Site UX Analysis findings

| ID  | Area                        | Status                                                                                                                           | Changed paths                                                                                   | Test IDs             |
| --- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | -------------------- |
| F1  | Landing hierarchy           | Deferred — the hero already follows Hick's and Fitts's laws and its DOM is locked by AC-019, AC-020 and AC-026; no defect found. | none                                                                                            | none                 |
| F2  | Offer/pricing clarity       | Implemented (via R1)                                                                                                             | `src/components/Pricing.tsx`, `src/App.css`, `src/i18n/locales/en.ts`, `src/i18n/locales/es.ts` | AC-027-22, AC-027-24 |
| F3  | Proof                       | Deferred — needs owner decision on what may be disclosed publicly; see R4.                                                       | none                                                                                            | none                 |
| F4  | FAQ                         | Implemented (via R2)                                                                                                             | `src/components/Faq.tsx`, `src/App.css`, `src/i18n/locales/en.ts`, `src/i18n/locales/es.ts`     | AC-027-22, AC-027-24 |
| F5  | Booking flow                | Deferred — no defect; flow already meets the Tesler and Doherty directives in `15-design.md`.                                    | none                                                                                            | none                 |
| F6  | Language and legal surfaces | Implemented (via R3)                                                                                                             | `src/App.css`                                                                                   | AC-027-23            |
| F7  | Thought leadership          | Deferred — new content program; see R5 for balance impact.                                                                       | none                                                                                            | none                 |

## Design conformance

- Existing tokens only (`--color-accent`, `--space-*`, `--text-*`, `--font-mono`); no new palette, font or runtime dependency.
- No inline `style=` attributes; the added FAQ link and recommended label use classes.
- Touch targets: FAQ link and footer links are `min-height: 44px`; focus-visible and reduced-motion rules are inherited from the existing global rules.
- ES and EN dictionaries gain identical keys (`pricing.diagnostic.recommended`, `faq.cta`); no currency figures or dashes added.
- Primary CTA still targets `#booking`; no backend API contract changed.
