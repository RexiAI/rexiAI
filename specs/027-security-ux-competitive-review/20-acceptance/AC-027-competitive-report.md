# AC-027 Task 7 — Decision-grade competitive UX report

## AC-027-18 — Report contains all required sections and decision framework
Given `docs/competitive-ux/03-competitive-report.md`
When its section headings and Executive Summary are read
Then it contains `## 1. Executive Summary`, `## 2. Market Landscape & Category Framing`, `## 3. Competitor Tiers`, `## 4. Benchmarking Matrix`, `## 5. Deep Dives`, `## 6. White-Space & Threats`, `## 7. Strategic Recommendations`, `## 8. Sources & Methodology Appendix`, `## 9. Current-Site UX Analysis`, and `## Trigger Questions for Team Alignment`
And the Executive Summary has 3-5 bullet takeaways
And the report answers `Who do we compete with?`, `How do we compete?`, and `Where are our differentiators defensible?`.

## AC-027-19 — Landscape, tiers, and benchmarking matrix include RexiAI and all competitors
Given the scoped competitor set and the final report
When the landscape, tiers, and benchmarking matrix sections are inspected
Then the landscape contains a 2×2 map and tension plot using `Technical credibility` and `Commercial clarity`, places RexiAI and every profiled competitor, names the target quadrant, and identifies its occupant(s)
And Competitor Tiers has `### Direct`, `### Adjacent`, and `### Aspirational` subsections containing every scoped competitor exactly once
And the Benchmarking Matrix has a row for every competitor plus a RexiAI self-assessment row, columns for all eight dimensions plus separate `Technical credibility` and `Commercial clarity` columns, a heatmap legend, and no blended total column.

## AC-027-20 — Deep dives, white-space, recommendations, and trigger questions
Given `docs/competitive-ux/03-competitive-report.md`
When its Deep Dives, White-Space & Threats, Strategic Recommendations, and Trigger Questions sections are inspected
Then Deep Dives contains 3-5 named competitors from the scoped set, each with `What they do`, `What RexiAI should learn`, and `What RexiAI should avoid`
And White-Space & Threats confirms whether the target quadrant is open, names substitute threats (AI/no-code tools, in-house IT, generalist providers), and states at least one RexiAI own risk
And Strategic Recommendations contains 3-5 prioritized moves, each with an `Impact`/`Effort` priority, a `Balance impact:` line tied to `60% / 25% / 15%`, and an explicit flag when a move shifts the brand balance
And Trigger Questions contains five questions covering target-quadrant openness, the sharpest 12-month threat, brand balance, closing vs conceding a trailing dimension, and the one move that widens distinctiveness without costing credibility.

## AC-027-21 — Current-site UX analysis cites repository evidence
Given the final report and the repository
When `## 9. Current-Site UX Analysis` and `## 8. Sources & Methodology Appendix` are read
Then the UX analysis cites at least five paths from `src/i18n/locales/es.ts`, `src/i18n/locales/en.ts`, `src/components/Hero.tsx`, `src/components/BookingWidget.tsx`, `src/components/BookingSection.tsx`, `src/components/Faq.tsx`, `src/components/Pricing.tsx`, `src/components/Proof.tsx`, `index.html`, and `src/pages/`
And it covers landing hierarchy, offer/pricing clarity, proof/FAQ, booking flow, and language/legal surfaces
And it contains at least five findings with `Evidence:` and `Recommendation:` lines
And the Sources & Methodology Appendix includes dimensions/weights, scoped tiers, per-competitor source links, asserted-vs-proven verification notes, and references `competitive-platform-analysis`, `benchmark-methodology`, `competitive-report-structure`, and the research source recorded in Task 5 (`Firecrawl` or the documented `Google search via agy (Antigravity)` fallback).
