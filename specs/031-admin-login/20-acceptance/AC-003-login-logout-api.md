# Task 3: Login / logout endpoints

## AC-031-11 — Valid credentials set session cookie
Given all admin env vars are set and a same-origin request
When POST /api/admin/login with the correct username and password
Then status is 204
And Set-Cookie contains admin_session, HttpOnly, Secure, SameSite=Strict, Max-Age=28800

## AC-031-12 — Wrong password
When POST /api/admin/login with correct username and wrong password
Then status is 401 with error.code "INVALID_CREDENTIALS" and no Set-Cookie

## AC-031-13 — Wrong username gives identical response
When POST /api/admin/login with wrong username and correct password
Then status is 401 and the body equals the body of AC-031-12

## AC-031-14 — Unconfigured fails closed
Given ADMIN_PASSWORD_HASH is unset
When POST /api/admin/login with any body
Then status is 503 with error.code "ADMIN_NOT_CONFIGURED"

## AC-031-15 — Non-POST rejected
When GET /api/admin/login
Then status is 405 with error.code "METHOD_NOT_ALLOWED"

## AC-031-16 — Cross-origin rejected
Given Origin header "https://evil.example"
When POST /api/admin/login with correct credentials
Then status is 403 and no Set-Cookie

## AC-031-17 — Logout clears cookie
When POST /api/admin/logout same-origin
Then status is 204 and Set-Cookie sets admin_session with Max-Age=0

## AC-031-18 — Secrets never echoed
When any login request completes (success or failure)
Then the response body contains neither the password, the salt, nor the stored hash
