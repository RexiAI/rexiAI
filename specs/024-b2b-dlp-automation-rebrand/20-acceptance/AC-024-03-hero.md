# AC-024-03: Hero section rebrand and B2B CTA hierarchy

## AC-024-08 — Spanish Hero renders B2B DLP & Secure Automation positioning
Given the landing page rendered in the default Spanish (`es`) locale
When the `#hero` section is inspected
Then `.hero-eyebrow` displays `Ciberseguridad DLP · Automatización segura · Pymes B2B (España)`
And the single `<h1>` displays `Blindamos tus datos en Microsoft 365 y automatizamos tus procesos críticos.`
And `.hero-subtext` contrasts theoretical reports and uncontrolled automations with Microsoft 365 DLP audits, remediations, and banking-grade engineering

## AC-024-09 — Hero renders exactly two CTAs (#booking primary and #services secondary) with zero WhatsApp
Given the landing page rendered in either `es` or `en` locale
When the anchors inside `#hero .hero-ctas` are inspected
Then there are exactly 2 anchor elements
And the primary CTA (`.hero-cta--primary`) links to `#booking` (ES: `Solicitar diagnóstico inicial (30 min)`)
And the secondary CTA (`.hero-cta--secondary`) links to `#services` (ES: `Ver servicios y precios`)
And no link inside `#hero` references `wa.me` or `WhatsApp`

## AC-024-10 — English Hero maintains full B2B positioning parity
Given the landing page rendered in the English (`en`) locale
When the `#hero` section is inspected
Then `.hero-eyebrow`, `<h1>`, `.hero-subtext`, and both CTAs render English B2B DLP and secure automation copy with zero Spanish bleed and zero legacy Miami/plumber references
