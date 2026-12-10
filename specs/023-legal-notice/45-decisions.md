# 023 decisions (human gate, APPROVED)

1. Legal name/address/email/NIF are not committed: only Vercel env `VITE_LEGAL_*` (existing `legalEntity.ts`); fallbacks stay placeholders. `index.html` `<noscript>` takes `%VITE_LEGAL_NAME%`, injected at build by `vite.legal-html.ts` (placeholder when blank). Overrides Task 1 defaults, AC-023-01-01/02 and AC-023-05-01 literal name; tests assert placeholders/token instead.
2. NIF shows the visible `«NIF»` placeholder until `VITE_LEGAL_NIF` is set (`hasNif` exported). Overrides AC-023-03-04 (hidden when absent).
3. Route `/legal` primary, `/aviso-legal` alias.
4. Scenario IDs keep the 3-part form `AC-023-NN-NN` (already in acceptance headings).
