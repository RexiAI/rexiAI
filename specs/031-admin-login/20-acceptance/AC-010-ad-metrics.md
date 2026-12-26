# Task 10: Ad note metrics and validation

## AC-031-49 — Metrics from a real-life campaign
Given spend 31000 cents, impressions 42000, clicks 610, leads 18
When computeMetrics runs
Then CTR 1,45 %, CPC 0,51 €, CPM 7,38 €, CPL 17,22 € (display, 2 decimals)

## AC-031-50 — Zero leads
Given spend 5000 cents, clicks 40, leads 0
Then CPL is null and displayed "—"

## AC-031-51 — Zero impressions
Given impressions 0, clicks 0
Then CTR, CPC and CPM are null

## AC-031-52 — Clicks above impressions rejected
Given impressions 100, clicks 150
When validated
Then 400 VALIDATION_ERROR with fields.clicks set

## AC-031-53 — End before start rejected
Given start_date 2027-01-31, end_date 2027-01-01
Then VALIDATION_ERROR with fields.end_date set

## AC-031-54 — Missing campaign name rejected
Given campaign_name ""
Then VALIDATION_ERROR with fields.campaign_name set

## AC-031-55 — Cents never rounded to euros
Given spend 1999 cents
Then spend displays "19,99 €"
