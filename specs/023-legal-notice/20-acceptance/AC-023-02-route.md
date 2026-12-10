# AC-023-02: Aviso legal route

## AC-023-02-01 — /legal renders legal notice
Given the path is /legal
When App renders
Then the h1 is the legal notice title and the landing hero is absent

## AC-023-02-02 — Spanish alias
Given the path is /aviso-legal/
When App renders
Then the legal notice page renders

## AC-023-02-03 — Missing pathname
Given window.location has no pathname
When isLegalNoticePath is called
Then it returns false

## AC-023-02-04 — Other paths unaffected
Given the path is /privacy
When App renders
Then the privacy page renders, not the legal notice
