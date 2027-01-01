# AC-038-03: Render 2–3 concrete diagnostic points on the `/resultado` qualified screen

## AC-038-08 — Qualified `/resultado` displays 3 tailored diagnostic points before the Cal.com embed
Given a qualified `diag_result` stored in `localStorage` with `answers` `{ entorno: "m365", ia_confidencial: "sin_controles", normativa_brechas: "exigencia_normativa", empleados: "50_150", urgencia: "3-meses" }`
When `/resultado` initializes
Then `#resultado-resumen` is visible (`hidden` is `false`)
And `#resultado-resumen` precedes the `#agenda` Cal.com card in DOM order inside `#qualified-screen`
And `#resultado-puntos` contains 3 `<li>` items covering the user's environment (`Microsoft 365`), AI/channel control gap (`sin bloqueo` / `IA pública`), and compliance/timeline driver (`normativa` / `2–3 meses`)

## AC-038-09 — Diagnostic points adapt deterministically across qualified answer variants
Given `buildDiagnosticPoints` called with qualified answers covering `entorno` (`"m365"`, `"mixto"`, `"google"`), `ia_confidencial` (`"sin_controles"`, `"uso_informal"`, `"politica_papel"`, `"controlado"`), and `normativa_brechas` (`"exigencia_normativa"`, `"contratos_sensibles"`, `"preventivo"`, `"ninguna"`) with `urgencia` (`"cuanto-antes"`, `"3-meses"`, `"este-ano"`, `"mirando"`)
When each combination is evaluated
Then `buildDiagnosticPoints` returns 3 non-empty points with distinct `id` values (`"entorno"`, `"control"`, `"motivo"`)
And each point's text reflects the specific answer rather than a static generic string
And no point contains raw option keys (e.g., `"sin_controles"`), pricing text (`/precio/i`), or `"Las 4 áreas"`

## AC-038-10 — Partial or missing answers degrade gracefully without empty cards
Given a qualified `diag_result` with only 2 recognized answers (`entorno: "google"` and `ia_confidencial: "politica_papel"`, omitting `normativa_brechas` and `urgencia`)
When `/resultado` initializes
Then `#resultado-resumen` is visible and `#resultado-puntos` renders exactly 2 `<li>` items
And when `diag_result` has empty or missing `answers`
Then `#resultado-puntos` has 0 `<li>` items and `#resultado-resumen` remains hidden (`hidden` is `true`)

## AC-038-11 — Event flow and qualified/no-encaja screen invariants remain untouched
Given a qualified `diag_result` with `conFecha: true`
When `/resultado` initializes
Then Meta Pixel fires `VeAgenda` and `VeCalendario` exactly once with unchanged payloads
And `#qualified-screen` contains no `<video>`, no `<table>`, no pricing text (`/precio/i`), and no `"Las 4 áreas"` text
And when `diag_result` has `encaja: false`
Then `#no-encaja-screen` is visible and `#resultado-resumen` is not shown (`#qualified-screen` remains hidden)
