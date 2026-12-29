# 32-final-audit — 036-quiz-ciberseguridad

## Incomplete

- Production merge/deploy: intentionally not done; the autopilot contract forbids merges and the owner must review the draft PR. The preview is deployed and verified.
- Native Cal.com form completion/cancellation was not exercised end to end in this spec; booking state was verified with a signed Cal.com-shaped webhook against the preview.
- Visual Meta Events Manager and inbox confirmation were not opened; the preview worker reported `email_*` and `meta_*` channels as delivered/sent.

## Assumed without checking

- The preview used the configured preview secrets/connected Airtable and Neon resources; the synthetic Airtable records and the test rows were removed after evidence capture.
- The scoring cut at 40 and the existing deliverability pipeline are unchanged, as approved by the owner.
- The existing Airtable `Opportunity Value` stays at 0 for new leads because no monetary saving is calculated in this phase.

## Not exercised

- Real user traffic, ad campaigns, production deployment, physical mobile devices, and cancellation through the live Cal.com UI.
