# AC-027 Task 6 — Scored competitor profile cards

## AC-027-15 — Scoring method lists all nine dimensions and separate tension poles
Given `docs/competitive-ux/02-benchmark-profiles.md`
When its `## Scoring Method` section is read
Then it lists all nine dimensions with weights: Positioning clarity & distinctiveness (18%), Brand voice / verbal distinctiveness (15%), Visual identity & site craft (15%), Service offer & packaging (12%), Evidence & credibility (12%), Enterprise-readiness / commercial maturity (10%), Thought leadership / content presence (8%), Pricing transparency & engagement model (5%), and Client's strategic tension (5%)
And it states that `Technical credibility` and `Commercial clarity` are scored separately and never averaged
And it states the 1-5 rubric anchors
And it cites `benchmark-methodology`.

## AC-027-16 — One evidence-backed profile card per scoped competitor
Given the scoped competitor set from `01-positioning-and-competitor-set.md`
When the `## Profile Cards` section of `02-benchmark-profiles.md` is inspected
Then there is one `### <Competitor name>` card for every scoped competitor, matching the names exactly, with 8-12 cards total
And every card contains `Profile / Tier`, `One-liner`, `Model / size / geography`, and `Notable clients / evidence` with `proven` or `asserted` labels
And every card has a `Dimension scores` table with header `| Dimension | Score (1-5) | Justification | Source |` and rows for all eight dimensions plus separate `Technical credibility` and `Commercial clarity` rows
And every score is an integer 1-5 with a non-empty justification and a `Source` containing `http`
And every card contains at least two distinct `http` source URLs
And every card has `Tension Plot` lines for `Technical credibility:` and `Commercial clarity:` plus a `Quadrant:` line
And every card has `Read for RexiAI` lines `Strength to learn from`, `Weakness to exploit / white-space it exposes`, and `Threat to RexiAI`.

## AC-027-17 — RexiAI self-assessment and tension plot summary present
Given `docs/competitive-ux/02-benchmark-profiles.md`
When `## Tension Plot Summary` and `## RexiAI Self-Assessment` are read
Then the summary lists every profiled competitor and RexiAI with both pole scores and a quadrant
And the self-assessment scores RexiAI on the same eight dimensions plus the two tension poles with justifications and repo-path sources such as `src/...` or `index.html`
And no blended or composite total column appears in any profile or summary table.
