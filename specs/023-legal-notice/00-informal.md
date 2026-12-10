# 023 — Legal notice (Aviso legal) with the owner's legal identity

## Problem

Meta business verification for the WhatsApp API rejects the website because the
business's legal name does not appear on it. The site is run by a Spanish
autónomo, and Spanish law (LSSI-CE art. 10) already requires a professional
website to show the owner's identity anyway.

## What we want

- A footer line on every page with the legal name **Daniel Bueno Pacheco** and a
  link to a new **Aviso legal** page.
- An **Aviso legal** page (route like the existing privacy page) containing:
  - Titular: Daniel Bueno Pacheco (autónomo)
  - Domicilio: Calle Beira 54, 37008 Salamanca, España
  - Contact: a contact email (reuse the one the site already shows; if none, a
    placeholder the owner fills in)
  - NIF: shown only if the owner provides it (leave a clearly marked TODO config
    value, never a made-up number)
  - Short standard LSSI text: object of the site, intellectual property, liability.
- Text in the site's existing languages (follow how the privacy page handles i18n).
- The legal name must be present in the server-rendered/static HTML so an external
  crawler (Meta) can read it without running JS, if the build allows it; otherwise
  at least in the footer of every route.

## Out of scope

- Cookie banner, terms of sale.
