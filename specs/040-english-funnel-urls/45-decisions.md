Condition: Dev/preview middleware compatibility for /resultado and /gracias in src/funnel/routes.ts is phrased as optional ('if needed')
Options: Keep /resultado -> /result.html and /gracias -> /thank-you.html aliases in routes.ts vs remove them and rely solely on vercel.json 301 redirects
Chosen: Keep /resultado -> /result.html and /gracias -> /thank-you.html aliases in src/funnel/routes.ts alongside canonical /result -> /result.html and /thank-you -> /thank-you.html
Why: Most conservative reversible choice: preserves local dev/preview compatibility for legacy Spanish URLs while vercel.json enforces production 301 redirects
Reversibility: Reversible by removing two map entries in src/funnel/routes.ts
At: 2027-01-01T23:23:06Z

Condition: Exported TypeScript symbol names for renamed funnel modules (beyond resultContent.ts) and HTML DOM IDs/CSS classes are not individually enumerated
Options: Rename exported TS symbols to English while preserving HTML DOM IDs and CSS classes vs keep Spanish TS exports vs also rename DOM IDs and CSS classes
Chosen: Rename exported TS symbols (initResultPage, ResultPageOptions, ResultView, initDisqualifiedForm, DisqualifiedOptions, initThankYouPage) while preserving existing DOM IDs and CSS class names
Why: Fulfills English exported symbols in src/funnel/ while avoiding unnecessary DOM/CSS churn and visual regression risk
Reversibility: Fully reversible via symbol or selector rename
At: 2027-01-01T23:23:06Z

