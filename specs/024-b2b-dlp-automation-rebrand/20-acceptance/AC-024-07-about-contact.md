# AC-024-07: About and Contact sections — senior B2B engineering profile and email CTA

## AC-024-20 — About renders Daniel Bueno's sober senior B2B profile
Given the landing page rendered in `es` or `en` locale
When the `#about` section is inspected
Then `.about__name` displays `Daniel Bueno`
And `.about__role` displays ES `Fundador e Ingeniero de Software · RexiAI` (EN equivalent)
And `.about__location` names Spain with remote work and on-site project sessions (no Miami)
And `.about__bio` cites Universidad de Valladolid (Telecommunications Engineering), +10 years at Open Digital Services (Banco Santander), Grupo BME, and Verisure España, and collaboration with CISSP-certified DLP technical leadership
And `.about__links` includes `mailto:info@rexi-ai.com` and `https://github.com/RexiAI`
And zero references to padel, Miami, or the technical partner's personal name or current employer appear in `#about`

## AC-024-21 — Contact renders B2B corporate email fallback CTA
Given the landing page rendered in `es` or `en` locale
When the `#contact` section is inspected
Then `.contact__cta` links to `mailto:info@rexi-ai.com`
And the heading and body use B2B technical inquiry framing without legacy SMB phrasing (`Cuéntame qué está roto`, `Tell me what is broken`)
