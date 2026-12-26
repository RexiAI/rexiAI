# Task 9: Postgres foundation

## AC-031-47 — Migration creates ad_notes
Given an empty test database
When the migration runs
Then table ad_notes exists with the columns listed in 10-tasks.md Task 10 and CHECK constraints spend_cents >= 0 and clicks <= impressions

## AC-031-48 — Parameterized queries only
Given campaign_name "x'); DROP TABLE ad_notes;--"
When a note is created and listed
Then the note is stored verbatim and ad_notes still exists
