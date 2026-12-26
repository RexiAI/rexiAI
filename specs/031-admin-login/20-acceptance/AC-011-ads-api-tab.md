# Task 11: Ads notes API and tab

## AC-031-56 — Create and list
Given a valid cookie and same Origin
When POST /api/admin/ads with campaign "Auditoría IA – Madrid", objective LEADS, start 2027-01-01, spend 31000
Then status 201 and GET /api/admin/ads includes it

## AC-031-57 — Update
When PUT /api/admin/ads/:id with spend 35000
Then status 200 and the note has spend 35000 and a newer updated_at

## AC-031-58 — Delete unknown id
When DELETE /api/admin/ads/<random uuid>
Then status 404 "NOT_FOUND"

## AC-031-59 — Auth and CSRF
Given no cookie → any ads endpoint returns 401
Given cookie but Origin "https://evil.example" → POST returns 403

## AC-031-60 — DB unconfigured
Given DATABASE_URL unset
When GET /api/admin/ads with valid cookie
Then status 503 "ADMIN_DB_NOT_CONFIGURED"

## AC-031-61 — Empty state
Given no notes
When the Anuncios Meta tab opens
Then text "Aún no hay anuncios" is shown with a "Nueva nota" button

## AC-031-62 — Delete needs confirmation
Given a note in the list
When delete is clicked and the confirmation is cancelled
Then no DELETE request is sent
