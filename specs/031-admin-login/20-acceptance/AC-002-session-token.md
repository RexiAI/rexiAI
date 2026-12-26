# Task 2: Signed session token

## AC-031-06 — Fresh token verifies
Given a token created for "admin" at time T with secret S
When verified at T + 1 h with secret S
Then result is ok with username "admin"

## AC-031-07 — Expired at exactly 8 h
Given a token created at time T
When verified at T + 8 h
Then result is not ok

## AC-031-08 — Tampered payload rejected
Given a valid token whose payload is altered to username "other"
When verified with secret S
Then result is not ok

## AC-031-09 — Wrong secret rejected
Given a valid token signed with S
When verified with a different secret
Then result is not ok

## AC-031-10 — Garbage input rejected
Given the token "not.a.token"
When verified
Then result is not ok and nothing throws
