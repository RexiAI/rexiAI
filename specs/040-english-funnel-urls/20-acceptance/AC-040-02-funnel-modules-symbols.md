# AC-040-02: Rename `src/funnel/` source modules, stylesheets, and exported symbols to English

## AC-040-06 — All 8 renamed English funnel files exist and legacy Spanish files are removed
Given the `src/funnel/` directory
When checking file presence
Then `resultContent.ts`, `resultInsights.ts`, `resultDisqualified.ts`, `resultPage.ts`, `resultPage.css`, `resultPageView.ts`, `thankYouPage.ts`, and `thankYouPage.css` all exist
And `resultadoContent.ts`, `resultadoInsights.ts`, `resultadoNoEncaja.ts`, `resultadoPage.ts`, `resultadoPage.css`, `resultadoPageView.ts`, `graciasPage.ts`, and `graciasPage.css` do not exist

## AC-040-07 — `resultContent.ts` exports `RESULT_CONTENT`, `PERSONA`, `firstName`, and `levelLabel`
Given `src/funnel/resultContent.ts`
When importing `RESULT_CONTENT`, `PERSONA`, `firstName`, and `levelLabel`
Then `RESULT_CONTENT.saludo('Ana')` returns `'Hola, Ana'` and `RESULT_CONTENT.saludo('')` returns `'Hola'`
And `PERSONA.foto` is `'/daniel-bueno.png'`
And `firstName('  Ana López ')` returns `'Ana'` and `firstName('')` returns `''`
And `levelLabel('critico')` returns `'Exposición crítica'` and `levelLabel(undefined)` returns `'Fuera de alcance'`

## AC-040-08 — `resultPage.ts`, `resultPageView.ts`, `resultDisqualified.ts`, and `thankYouPage.ts` export English APIs
Given the renamed TypeScript modules in `src/funnel/`
When importing `initResultPage` from `resultPage.ts`, `initDisqualifiedForm` from `resultDisqualified.ts`, `buildDiagnosticPoints` from `resultInsights.ts`, `renderPersonaAvatar` from `resultPageView.ts`, and `initThankYouPage` from `thankYouPage.ts`
Then each function is exported and callable with the same runtime behavior as before the rename
And `resultPage.ts` initializes the qualified or disqualified screen on `result.html`
And `thankYouPage.ts` initializes the greeting and future appointment display on `thank-you.html`

## AC-040-09 — Meta Pixel events and Cal.com embed behavior remain unchanged after rename
Given a qualified stored funnel result with `conFecha: true` and accepted cookie consent on `result.html`
When `initResultPage` runs
Then Meta Pixel fires `VeAgenda` with `RESULT_CONTENT.eventoAgenda` and `VeCalendario` with `{ content_name: RESULT_CONTENT.eventoCalendarioContent }`
And Cal.com inline embed mounts using the geo-routed calendar URL
And when `conFecha: false`, Meta Pixel fires `ResultadoSinFecha` instead of `VeCalendario`
And when `encaja: false`, Meta Pixel fires `VeAgenda` and `ResultadoNoEncaja` without mounting Cal.com
And when `initThankYouPage` runs on `thank-you.html`, Meta Pixel fires `VeGracias`
