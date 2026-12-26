# Task 12: Monthly summary

## AC-031-63 — Ratios from totals
Given January notes A (spend 10000, impr 10000, clicks 100, leads 2) and B (spend 20000, impr 30000, clicks 160, leads 8)
When Resumen renders
Then January shows spend 300,00 €, CTR 0,65 %, CPC 1,15 €, CPM 7,50 €, CPL 30,00 €

## AC-031-64 — Months without notes omitted
Given notes only in January and March
Then the table has exactly two rows: January and March

## AC-031-65 — Empty state
Given no notes
Then the summary shows an empty state and no table
