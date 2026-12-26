# Task 1: Password hash verification

## AC-031-01 — Correct password verifies
Given a salt and hash produced by the hash script for password "correct-horse"
When verifyPassword("correct-horse", salt, hash) is called
Then it resolves true

## AC-031-02 — Wrong password rejected
Given the same salt and hash
When verifyPassword("wrong", salt, hash) is called
Then it resolves false

## AC-031-03 — Empty candidate rejected without throwing
Given the same salt and hash
When verifyPassword("", salt, hash) is called
Then it resolves false

## AC-031-04 — Malformed stored hash rejected without throwing
Given a stored hash of the wrong length
When verifyPassword("correct-horse", salt, badHash) is called
Then it resolves false

## AC-031-05 — Different salt, different hash
Given the hash script run twice on the same password
Then the two salts differ and the two hashes differ
