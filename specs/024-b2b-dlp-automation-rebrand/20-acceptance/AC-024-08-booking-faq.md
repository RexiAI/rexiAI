# AC-024-08: BookingSection B2B qualification flow and 5-item native <details> FAQ

## AC-024-22 — BookingSection renders 30-min B2B diagnostic heading, narrative, and 3-step flow
Given the landing page rendered in `es` or `en` locale with `/api/config` resolved
When the `#booking` section is inspected
Then `h2.booking__title` displays ES `Reserva una sesión de diagnóstico inicial (30 min)` (EN equivalent)
And `.booking__narrative` frames a 30-minute diagnostic call with no generic sales pitch, evaluating M365 DLP risks or automation scope
And `ol.booking-steps` contains exactly 3 steps (ES: `Elige hueco`, `Revisamos tu entorno y prioridad`, `Recibes propuesta cerrada en 48 h`)
And neither free mode nor paid mode mentions legacy `1.200 €` / `$1,200` / `600 €/mes` / `$600` figures

## AC-024-23 — BookingSection renders B2B qualification guidance without breaking the booking form API
Given the landing page rendered in `es` or `en` locale with `/api/config` resolved
When `.booking-qualification` inside `#booking` is inspected
Then it prompts the buyer with the 3 B2B qualification items (company, approximate employee count, and Microsoft 365 usage)
And the booking form still renders its existing required inputs (`date`, `slot`, `email`, `name`) and submit button cleanly

## AC-024-24 — FAQ renders exactly 5 real B2B IT Director / CEO objections using native <details>/<summary>
Given the landing page rendered in `es` or `en` locale
When the `#faq` section is inspected
Then `#faq` renders exactly 5 `<details className="faq__item">` elements with matching IDs across locales (`credentials-nda`, `existing-it-provider`, `tenant-data-ownership`, `why-combine-dlp-automation`, `no-soc-no-erp-replacement`)
And each `<details>` contains one `<summary className="faq__summary">` question and one `<p className="faq__answer">` non-empty answer
And the 5 questions cover: (1) system access & CISSP/NDA/GDPR art. 28 credentials, (2) differentiation vs. existing M365 IT MSP, (3) client tenant & data ownership, (4) why combine cybersecurity + automation, and (5) no 24/7 SOC or ERP replacement required

## AC-024-25 — FAQ contains no invented SLAs, no unlisted prices, and no NDA violations
Given the landing page rendered in `es` and `en` locales
When the text of `#faq` is scanned
Then it contains zero percentage SLA claims (`%`, `99.9`), zero unlisted monetary amounts, zero legacy SMB answers (`600 €/mes`, `$600/month`, `móvil`), and zero exposure of the technical partner's personal name or current employer
