# Task 4: Durable brute-force lockout

## AC-031-19 — Fifth failure locks the IP
Given IP A has 4 failed logins in the last 15 min
When IP A fails a 5th time and then sends correct credentials
Then the correct-credentials request gets 429 "TOO_MANY_ATTEMPTS" with a Retry-After header and no Set-Cookie

## AC-031-20 — Four failures still allow login
Given IP A has 4 failed logins in the last 15 min
When IP A sends correct credentials
Then status is 204 and IP A's failure count is reset to 0

## AC-031-21 — Lock expires
Given IP A was locked 15 min ago and the key TTL has elapsed
When IP A sends correct credentials
Then status is 204

## AC-031-22 — Global lock
Given 20 failures across different IPs within 15 min
When a new IP B sends correct credentials
Then status is 429 "TOO_MANY_ATTEMPTS"

## AC-031-23 — Store unavailable fails closed
Given UPSTASH_REDIS_REST_URL is unset
When POST /api/admin/login with correct credentials
Then status is 503 "ADMIN_NOT_CONFIGURED"
