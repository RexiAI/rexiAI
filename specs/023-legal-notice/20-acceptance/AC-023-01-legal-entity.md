# AC-023-01: Legal identity defaults

## AC-023-01-01 — Name default
Given VITE_LEGAL_NAME is unset
When LEGAL_ENTITY is read
Then name is "Daniel Bueno Pacheco"

## AC-023-01-02 — Address default
Given VITE_LEGAL_ADDRESS is unset
When LEGAL_ENTITY is read
Then address is "Calle Beira 54, 37008 Salamanca, España"

## AC-023-01-03 — Email default reused
Given VITE_LEGAL_EMAIL is unset
When LEGAL_ENTITY is read
Then email is "info@rexi-ai.com"

## AC-023-01-04 — Env overrides default
Given VITE_LEGAL_NAME is "Otro Nombre"
When LEGAL_ENTITY is read
Then name is "Otro Nombre"

## AC-023-01-05 — NIF not provided
Given VITE_LEGAL_NIF is unset or whitespace
When the NIF accessor is read
Then it reports NIF not provided

## AC-023-01-06 — NIF provided
Given VITE_LEGAL_NIF is "X1234567Z"
When the NIF accessor is read
Then it returns "X1234567Z"
