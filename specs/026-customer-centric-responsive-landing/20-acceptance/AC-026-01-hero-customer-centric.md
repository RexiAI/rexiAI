# AC-026-01: Customer-centric hero copy

## AC-026-01 — Hero leads with the buyer problem and omits credentials

Given the landing page rendered in Spanish or English
When the hero eyebrow, headline, and subtext are read
Then the headline expresses the buyer's problem or outcome
And none of `Santander`, `BME`, `Verisure`, `CISSP`, `ex-`, `Especialistas`, or `Specialists` appear in eyebrow, headline, or subtext
And the subtext uses second-person buyer framing (`tu`/`tus` or `your`), mentions Microsoft 365, DLP, and closed scope (`alcance, precio y calendario cerrados` / `fixed scope, price, and schedule`)
And no eyebrow, headline, or subtext contains em-dash, en-dash, `€`, `$`, or `EUR`

## AC-026-02 — Credentials remain as supporting proof after the CTAs

Given the rendered hero in either locale
When the DOM order is inspected
Then `.hero-eyebrow`, `h1.hero-title`, `.hero-subtext`, `.hero-ctas`, then `.hero-proof` appear in that order
And `.hero-proof` contains `Santander`, `BME`, `Verisure`, `CISSP`, `NDA`, `28`, and the locale's privacy-law token (`RGPD` or `GDPR`)

## AC-026-03 — Hero keeps two CTAs with clear primary emphasis

Given the rendered hero in either locale
When the links inside `.hero-ctas` are inspected
Then there are exactly two links
And the primary link has class `hero-cta--primary` and `href="#booking"`
And the secondary link has class `hero-cta--secondary` and `href="#services"`
And there is no `mailto:` or `wa.me` link in the hero
