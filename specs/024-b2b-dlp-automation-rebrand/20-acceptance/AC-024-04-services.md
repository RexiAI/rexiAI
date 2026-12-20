# AC-024-04: Services section — 2 integrated capabilities and 3 B2B Before/After cases

## AC-024-11 — Services renders 2 integrated B2B capability blocks instead of a single SMB offer
Given the landing page rendered in `es` or `en` locale
When the `#services` section is inspected
Then `h2.section-title` renders the unified engineering thesis title (ES: `Dos capacidades, un mismo criterio de ingeniería`) with its subtitle
And `.capabilities-grid` contains exactly 2 `<article className="capability-card">` blocks
And the first block covers Ciberseguridad & Prevención de Fuga de Datos (DLP / Microsoft 365), names the 10-business-day diagnostic and executable remediation roadmap, and cites CISSP-certified specialist leadership without exposing identity or employer
And the second block covers Automatización Segura de Procesos e Integración ERP on client infrastructure with traceability and 100% client ownership

## AC-024-12 — Services renders exactly 3 B2B Before/After comparison cases
Given the landing page rendered in `es` or `en` locale
When the `ol.examples` list inside `#services` is inspected
Then it contains exactly 3 `li.example-row` items with matching IDs across locales (`dlp-control`, `technical-remediation`, `erp-operations`)
And in Spanish their headings are `Control de datos (M365 / DLP)`, `Remediación técnica`, and `Operación y ERP`
And no legacy SMB trade rows (`plumber`, `shop`, `salon`, `receptionist`) remain

## AC-024-13 — Before/After cells preserve accessible grid/flex separation and aria-hidden arrows
Given the landing page rendered in `es` or `en` locale
When each `.example-row` in `#services` is inspected alongside `src/App.css`
Then each row has 2 `.example-row__cell` elements with distinct `.example-row__label` (`antes`/`después` in ES, `before`/`after` in EN) and `.example-row__text` nodes
And each row includes 1 `.example-row__arrow` with `aria-hidden="true"`
And `.example-row__cell` uses `display: grid` or `display: flex` in `src/App.css`
