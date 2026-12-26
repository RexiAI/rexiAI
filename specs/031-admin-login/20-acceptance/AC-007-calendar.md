# Task 7: Calendar tabs

## AC-031-36 — Bookings proxied without leaking key
Given a valid cookie and cal.diy returns 2 bookings
When GET /api/admin/bookings?from=2027-01-04&to=2027-01-10
Then status 200 with 2 items sorted by start, and the response contains no CALDIY_API_KEY value

## AC-031-37 — Range too large
When GET /api/admin/bookings?from=2027-01-01&to=2027-03-15
Then status 400 "INVALID_RANGE"

## AC-031-38 — Upstream failure
Given cal.diy responds 500 with body "internal detail"
When GET /api/admin/bookings for a valid range
Then status 502 "CALENDAR_UPSTREAM_ERROR" and body lacks "internal detail"

## AC-031-39 — Unauthenticated
Given no cookie
When GET /api/admin/bookings
Then status 401 and cal.diy is not called

## AC-031-40 — Week view shows bookings
Given bookings on Tue 2027-01-05 10:00 Europe/Madrid "Auditoría IA – Ana López"
When the Calendario tab shows week 2027-01-04
Then the Tuesday column lists "10:00 Auditoría IA – Ana López"

## AC-031-41 — Empty week
Given no bookings in the shown week
Then "Sin reservas esta semana" is shown

## AC-031-42 — Booking embed
Given calendarUrl "https://cal.example.com/dani/30min"
When the Reservar tab is active
Then an iframe titled "Reservar cal.diy" with an /embed src on that origin and a sandbox attribute is rendered
