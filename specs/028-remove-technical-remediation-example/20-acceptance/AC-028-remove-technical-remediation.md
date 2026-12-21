# AC-028: Remove technical-remediation example from locales

## AC-028-01 — ES and EN examples list only dlp-control and erp-operations
Given the ES and EN dictionaries
When `services.examples` ids are read
Then both equal `['dlp-control', 'erp-operations']`

## AC-028-02 — No "Remediación técnica" / "Technical remediation" trade remains
Given the ES and EN dictionaries
When every `services.examples[].trade` is read
Then none equals `Remediación técnica` (ES) or `Technical remediation` (EN)

## AC-028-03 — Remaining examples are unchanged
Given the ES and EN dictionaries
When `dlp-control` and `erp-operations` entries are read
Then their `trade`, `before`, and `after` strings equal the pre-change values

## AC-028-04 — Founder bio keeps its wording
Given the ES dictionary
When `about.bio` is read
Then it still contains `remediación técnica`
