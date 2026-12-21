# AC-027 Task 5 — Positioning brief and scoped competitor set

## AC-027-12 — Positioning brief grounded in repository facts
Given `docs/competitive-ux/01-positioning-and-competitor-set.md`
When its `## Positioning Brief` section is read
Then it contains the labels `Identity / aesthetic register:`, `Offer:`, `Target clients:`, `Differentiator:`, `Scoping consequence:`, `Strategic tension:`, and `Brand balance:`
And the values name RexiAI, Microsoft 365/Purview DLP, secure automation/ERP integration, Spanish B2B SMEs 25-250 employees, ex-Santander, BME, Verisure, CISSP, NDA, RGPD art. 28, closed-scope diagnostic and implementation formats, the 30-minute call, and the 48 h proposal
And `Strategic tension:` names `Technical credibility` and `Commercial clarity` as separate poles
And `Brand balance:` records `60% technical credibility, 25% commercial clarity, 15% visual/editorial craft`.

## AC-027-13 — Candidate scoring and scoped tiered set follow competitive-platform-analysis
Given the positioning and competitor-set document
When its `## Selection Criteria`, `## Candidate Scoring Matrix`, and `## Scoped Competitor Set` sections are inspected
Then Selection Criteria covers size/model, niche/specialization, geography/market, pricing/engagement model, portfolio style, technical depth/craft maturity, and brand strength
And the Candidate Scoring Matrix has the columns `Candidate`, `Positioning stance`, `Specialization`, `Size band`, `Tier`, `Offer overlap (1-5)`, `Distinctiveness (1-5)`, `Commercial credibility (1-5)`, `Craft proximity (1-5)`, `Include?`, and `Sources`, with 10-18 named candidate rows and at least one `http` URL per row
And `## Scoped Competitor Set` has `### Direct`, `### Adjacent`, and `### Aspirational` subsections containing 8-12 total competitors
And every scoped competitor appears in the matrix, appears in exactly one tier, and has a bullet with `Sources:` followed by at least two distinct `http(s)` URLs.

## AC-027-14 — Sources, method, research source, and Firecrawl scratch handling recorded
Given the positioning and competitor-set document and `.gitignore`
When `## Sources and Method` and `.gitignore` are read
Then the section records `Research tool:` naming the source actually used (`Firecrawl` or `Google search via agy (Antigravity)`)
And it records whether Firecrawl was attempted first and, when the fallback was used, the reason (unavailable/no credits)
And it records a `Research date: YYYY-MM-DD` line, the two-source verification rule with `asserted` vs `proven` distinctions, and cites `competitive-platform-analysis`
And `.gitignore` contains a `.firecrawl/` entry.
