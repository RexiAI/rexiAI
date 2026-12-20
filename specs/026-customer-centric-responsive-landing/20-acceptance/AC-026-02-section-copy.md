# AC-026-02: Customer-centric section and metadata copy

## AC-026-04 — Services and Pricing lead with the buyer's situation

Given `es` and `en` locale dictionaries and the rendered landing
When section titles, subtitles, and intros are read
Then `services.title` and `services.subtitle` contain second-person buyer framing (`tu`/`tus` or `your`) and neither `Especialistas en` nor `Specialists in`
And capability ids are `dlp-m365` and `secure-automation`, and example ids are `dlp-control`, `technical-remediation`, `erp-operations`
And `pricing.intro` contains `48` and second-person buyer framing and neither `Especialistas en` nor `Specialists in`
And `pricing.diagnostic` and `pricing.implementation` keep the closed-scope labels (`Solo lectura · Alcance cerrado`, `En producción · Alcance cerrado`, `Read-only · Closed scope`, `Production deployment · Closed scope`)
And the DLP capability mentions Microsoft 365, DLP, Purview, and CISSP, and the ERP capability mentions ERP and `100`

## AC-026-05 — Proof, About, FAQ, Contact, and Booking preserve verifiable facts

Given `es` and `en` locale dictionaries
When proof, about, faq, contact, and booking copy is read
Then proof keeps pillar ids `critical-systems`, `cissp-leadership`, `legal-ownership` and mentions Santander, BME, Verisure, CISSP, NDA, and RGPD/GDPR art. 28
And about keeps the Valladolid bio with Open Digital Services, Santander, BME, Verisure, and CISSP
And FAQ has exactly 5 items containing CISSP, NDA, 28, Microsoft 365, tenant, DLP, SOC, and ERP
And contact keeps `info@rexi-ai.com` and `24 horas laborables` / `24 business hours` wording
And booking keeps the 30-minute call and 48 h/48 hours proposal turnaround

## AC-026-06 — Locale parity and forbidden-content invariants hold

Given the `es` and `en` dictionaries
When every string leaf is compared
Then both dictionaries have identical leaf paths, every leaf is non-empty and translated (except shared identifiers)
And no leaf contains em-dash, en-dash, `€`, `$`, or `EUR`
And no leaf matches `2 semanas|4-6 semanas|2 weeks|4-6 weeks|10 días laborables|10 business days` or `\b24\s*h\b|\b24\s*hours\b`

## AC-026-07 — Head metadata is customer-centric and synchronized

Given `index.html`, `es.head`, and `en.head`
When title and description metadata are inspected
Then `es.head.description` and `en.head.description` lead with buyer framing or outcome while containing Microsoft 365, DLP, and CISSP
And `index.html` title, description, OG title/description, and Twitter title/description equal the Spanish `es.head` values
And `lang="es"`, `og:locale="es_ES"`, and alternate `en_GB` remain present
