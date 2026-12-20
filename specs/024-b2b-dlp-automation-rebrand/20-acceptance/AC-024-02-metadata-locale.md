# AC-024-02: Document head metadata and es_ES / en locale parity

## AC-024-04 — Static index.html head matches Spanish B2B DLP & Secure Automation metadata
Given `index.html` and `src/i18n/locales/es.ts`
When the static `<head>` metadata is parsed
Then `<html lang="es">` is set
And `<title>`, `meta[name="description"]`, `og:title`, `og:description`, `twitter:title`, and `twitter:description` match `es.head.title` and `es.head.description` verbatim
And `og:locale` is `es_ES` and `og:locale:alternate` is `en_GB`
And `es.head.title` equals `RexiAI | Ciberseguridad DLP (Microsoft 365) y Automatización Segura para Empresas`

## AC-024-05 — Spanish and English dictionaries maintain exact shape and translation parity
Given `es` and `en` exported from `src/i18n/dictionary.ts`
When their object shapes, array lengths, and string leaves are compared
Then `es` and `en` have identical keys, nested structure, and array lengths across all sections
And `en.head.locale` is `en_GB` and `en.head.alternate` is `es_ES`
And every translatable string leaf in `es` is non-empty and distinct from `en` (excluding shared identifiers like email, GitHub URL, founder name, and item IDs)

## AC-024-06 — 100% legacy SMB/Miami demolition and strict NDA compliance across head and locales
Given the full serialized text of `index.html`, `src/i18n/locales/es.ts`, and `src/i18n/locales/en.ts`
When scanned case-insensitively and accent-insensitively
Then none of the legacy SMB/Miami terms appear (`miami`, `plomer`, `plumber`, `tienda`, `shop`, `salon`, `clinic`, `recepcionista`, `receptionist`, `es_us`, `en_us`, `1.200`, `1,200`, `600 €/mes`, `$600`, `tax-advisor`, `wa.me`, `whatsapp`, `padel`)
And only the founder's verified prior employers (Santander, BME, Verisure) are named, with zero exposure of the technical partner's name, photo, or current employer
And no USD currency symbol (`$`) appears in either locale

## AC-024-07 — Zero em-dashes and zero en-dashes in rendered metadata and dictionaries
Given `index.html`, `src/i18n/locales/es.ts`, and `src/i18n/locales/en.ts`
When scanned for typographic dash characters
Then zero em-dashes (`—`) and zero en-dashes (`–`) exist in any file
