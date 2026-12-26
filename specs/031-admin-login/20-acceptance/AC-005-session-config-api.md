# Task 5: Session and config endpoints

## AC-031-24 — Session with valid cookie
Given a valid admin_session cookie
When GET /api/admin/session
Then status is 200 with body {username: "admin"} and Cache-Control "no-store"

## AC-031-25 — Session without cookie
When GET /api/admin/session with no cookie
Then status is 401

## AC-031-26 — Config returns calendar URL
Given a valid cookie and ADMIN_CALENDAR_URL "https://cal.diy/owner"
When GET /api/admin/config
Then status is 200 with calendarUrl "https://cal.diy/owner"

## AC-031-27 — Config requires auth
Given no cookie
When GET /api/admin/config
Then status is 401 and the body has no calendarUrl

## AC-031-28 — Config with missing or non-https URL
Given a valid cookie and ADMIN_CALENDAR_URL "http://cal.diy/owner"
When GET /api/admin/config
Then status is 503 with error.code "ADMIN_CALENDAR_NOT_CONFIGURED"
