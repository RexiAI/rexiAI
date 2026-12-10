# AC-023-05: Legal name in static HTML

## AC-023-05-01 — index.html carries the name without JS
Given the repository index.html read as text
When it is parsed without executing scripts
Then the body (outside the JS-rendered #root content) contains "Daniel Bueno Pacheco" and an anchor href="/legal"
