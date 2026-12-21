# AC-028: Services renders two Before/After rows

## AC-028-05 — ES landing renders two example rows in order
Given the landing rendered with locale `es`
When `#services li.example-row` elements are queried
Then there are 2, with trades `Control de datos (M365 / DLP)` and `Operación y ERP`

## AC-028-06 — EN landing renders two example rows in order
Given the landing rendered with locale `en`
When `#services li.example-row` elements are queried
Then there are 2, with trades `Data control (M365 / DLP)` and `Operations & ERP`

## AC-028-07 — No technical-remediation row in the DOM
Given the landing rendered in `es` or `en`
When `#services [data-example="technical-remediation"]` is queried
Then no element is found

## AC-028-08 — Remaining rows keep labels and decorative arrow
Given the landing rendered in `es` or `en`
When each remaining `.example-row` is inspected
Then it shows the locale's before/after labels and an arrow with `aria-hidden="true"`
