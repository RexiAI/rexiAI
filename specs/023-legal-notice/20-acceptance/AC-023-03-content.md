# AC-023-03: Aviso legal content

## AC-023-03-01 — Spanish identity block
Given locale es and path /legal
When the page renders
Then it shows "Daniel Bueno Pacheco", "autónomo", "Calle Beira 54, 37008 Salamanca, España" and a mailto:info@rexi-ai.com link

## AC-023-03-02 — Mandatory sections
Given each locale es and en
When legalNotice content is read
Then it has sections for object of the site, intellectual property and liability, and both locales have equal section counts

## AC-023-03-03 — Language switch
Given locale es on /legal
When the EN button is clicked
Then the English title "Legal notice" shows and "Aviso legal" h1 is gone

## AC-023-03-04 — NIF hidden when absent
Given VITE_LEGAL_NIF is unset
When the page renders
Then no "NIF" label and no «NIF» placeholder appear

## AC-023-03-05 — NIF shown when provided
Given VITE_LEGAL_NIF is "X1234567Z"
When the page renders
Then "X1234567Z" appears
