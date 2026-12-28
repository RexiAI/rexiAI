# AC-033: Visitor diagnostic email HTML/text layout and design

## AC-033-17 — Dark and gold editorial shell
Given a qualifying lead
When `buildVisitorDiagnosticEmail(lead)` is called
Then the HTML uses a near-black outer background and a centered dark card (not white) with `max-width` between 600px and 640px
And the warm gold accent `#C8A96A` is used for eyebrows/labels/rules
And primary text is off-white and secondary text is muted grey-lilac
And content blocks have rounded corners

## AC-033-18 — Header shows absolute public logo URL plus readable text brand
Given a qualifying lead
When the rendered HTML is inspected
Then an `<img>` tag uses `src="https://www.rexi-ai.com/logo.png"` with a non-empty `alt`
And the textual brand name `RexiAI` is present outside the image
And no relative or local image path (e.g. `/logo.png`) is used

## AC-033-19 — Opening block uses eyebrow, serif headline with first name and estimate disclaimer
Given a qualifying lead with `nombre: 'Daniel Pérez'` and `locale: 'es'`
When the rendered HTML is inspected
Then it contains the gold uppercase eyebrow `TU DIAGNÓSTICO`
And a serif-headline containing `Daniel` and the report phrasing
And a paragraph stating the result is an estimate from the visitor's own answers and not an audit

## AC-033-20 — Highlight box shows the cost label, euro figure and bold annual hours
Given a qualifying lead with `coste_oportunidad: 28800` and `horas_anuales: 576`
When the rendered HTML is inspected
Then a distinct box (slightly lighter background) contains the gold uppercase label `COSTE DE OPORTUNIDAD ANUAL`
And the formatted figure `28.800 €`
And a supporting sentence with `576` in a `<strong>` element

## AC-033-21 — Summary rows show level, score and localized result indicators
Given a qualifying lead with `nivel: 'critico'` and `score: 95` in Spanish and in English
When each rendered HTML is inspected
Then label/value rows show the localized level and `95` (score)
And the localized indicators used on `/result` (annual cost, manual hours, equivalent working days, exposure index) are present in the lead's language
And each branch includes a short reading without invented figures

## AC-033-22 — Footer explains the email and links rexi-ai.com and privacy policy
Given any visitor email
When the rendered HTML is inspected
Then the footer explains why the visitor received the email
And it links to `https://www.rexi-ai.com` and the privacy policy URL (`https://www.rexi-ai.com/privacy`)
And it contains no generic "system email" wording

## AC-033-23 — Email compatibility, preheader, text version and determinism
Given any visitor email
When the rendered output is inspected
Then the HTML uses table-based layout with inline styles and a `<style>` block, contains no `<script>` and no `@font-face`/external font stylesheet link
And it declares dark-mode support (`color-scheme` / `supported-color-schemes`)
And a hidden preheader element carries the preview text
And the `text` version is non-empty and contains the same key metrics as the HTML
And no em-dash character (`—`) appears in HTML or text copy
And calling `buildVisitorDiagnosticEmail(lead)` twice with the same lead returns identical `subject`, `text` and `html`
