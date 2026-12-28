# AC-033: Visitor diagnostic email content

## AC-033-10 — Visitor email targets the lead with company sender and company reply-to
Given a parsed lead with `email: 'ana@acme.es'` and `locale: 'es'`
When `buildVisitorDiagnosticEmail(lead)` is called
Then `replyTo` is the company mailbox (`info@rexi-ai.com` or the configured `VITE_LEGAL_EMAIL`)
And `replyTo` is never `ana@acme.es`
And the Resend send for this email uses `to: ['ana@acme.es']` and sender `RESEND_FROM`/`EMAIL_FROM`

## AC-033-11 — Qualified visitor email renders real personalized metrics in Spanish
Given a qualifying lead (`nombre: 'Daniel Pérez'`, `encaja: true`, `score: 95`, `nivel: 'critico'`, `horas_anuales: 576`, `dias_laborables_anuales: 72`, `coste_oportunidad: 28800`, `locale: 'es'`)
When `buildVisitorDiagnosticEmail(lead)` is called
Then the subject names the diagnostic with the visitor's name or RexiAI brand
And the HTML and text contain the first name `Daniel`, `95`, `28.800 €`, `576`, `72`
And they include the localized critical-level label and the «COSTE DE OPORTUNIDAD ANUAL» label
And the text states it is an estimate based on the visitor's answers, not an audit

## AC-033-12 — English lead receives English email content
Given a qualifying lead with `locale: 'en'`
When `buildVisitorDiagnosticEmail(lead)` is called
Then the subject, HTML and text are in English (e.g. diagnostic title and cost label in English)
And no Spanish section heading from the Spanish template is rendered

## AC-033-13 — Non-qualified email is honest and non-commercial
Given a lead with `encaja: false` and `nivel: 'no_encaja'` and `coste_oportunidad: 0`
When `buildVisitorDiagnosticEmail(lead)` is called
Then the email is built for the `encaja: false` branch with an honest non-commercial reading
And it contains no booking/Cal.com CTA or promise of results
And it does not invent a non-zero opportunity amount

## AC-033-14 — User-supplied values are escaped and the subject blocks header injection
Given a lead with `nombre: 'Ana <script>alert(1)</script>\r\nBcc: evil@example.com'`
When `buildVisitorDiagnosticEmail(lead)` is called
Then the HTML contains no raw `<script>` (it is escaped as `&lt;script&gt;`)
And the subject contains no `\r` or `\n` characters

## AC-033-15 — Missing optional values render readable fallbacks
Given a lead with `nombre: ''`, `empresa: ''`, `nivel: ''`, `coste_oportunidad: 0`, `horas_anuales: 0`, `dias_laborables_anuales: 0`
When `buildVisitorDiagnosticEmail(lead)` is called
Then no template contains `undefined`, `NaN` or `null`
And the greeting falls back to `Hola` (Spanish) or `Hello` (English)
And the cost renders as `0 €` and the level uses a localized unknown-level fallback

## AC-033-16 — Visitor email excludes internal and tracking data
Given a lead with `tags: ['encaja', 'nivel_critico']`, `disqualify_reason: 'menos_20_empleados'`, `utm_source: 'meta'`, `utm_campaign: 'dlp_q1'`, `fbclid: 'fb.1.click'`, `fbp: 'fb.1.1700000000.42'`, `fbc: 'fb.1.1700000000.click123'`, `event_source_url: 'https://www.rexi-ai.com/quiz?utm_source=meta'`
When `buildVisitorDiagnosticEmail(lead)` is called
Then the HTML and text do not contain `nivel_critico`, `menos_20_empleados`, `dlp_q1`, `fb.1.click`, `fb.1.1700000000`, or `utm_source=`
And no token or operator-only field appears in the output
