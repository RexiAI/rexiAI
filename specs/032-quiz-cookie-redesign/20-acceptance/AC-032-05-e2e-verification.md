# AC-032-05: Updated AC-030 regression tests, AC-032 suite & bilingual CDP E2E script

## AC-032-24 — Existing AC-030 quiz tests reflect the 5-question model and canonical `/result` routing
Given `AC-030-02-scoring.test.ts`, `AC-030-03-quiz-ui.test.ts`, `AC-030-04-result-page.test.ts`, and `AC-030-05-routing-ctas.test.ts`
When `npm run test` runs
Then zero tests reference `frecuencia_fuga` or `"Pregunta 1 de 6"`
And all updated AC-030 tests and new AC-032 tests pass

## AC-032-25 — E2E CDP script verifies cookie banner consent gating, canonical `/privacy` href, and footer reopening
Given a built preview server at `REXI_E2E_SITE_URL`
When `tests/e2e/quiz-and-cookies.e2e.ts` opens `/` with clean `localStorage`
Then the Spanish cookie banner is visible with `"Rechazar"` (outline) and `"Aceptar"` (solid) buttons (`height >= 44px`) and policy link `href="/privacy"`
And no `connect.facebook.net` script exists before accepting
When the user accepts cookies
Then `localStorage.rexi_cookie_consent` equals `"accepted"` and the banner disappears
When the user clicks `"Preferencias de cookies"` in the footer
Then the banner becomes visible again

## AC-032-26 — E2E CDP script verifies `/quiz` reference layout, live `ES ↔ EN` switch, and navigation to canonical `/result`
Given a built preview server at `REXI_E2E_SITE_URL`
When `tests/e2e/quiz-and-cookies.e2e.ts` navigates to `/quiz`
Then the `LanguageSwitcher`, eyebrow pill, two-tone `<h1>`, subtitle `"5 preguntas · 1 minuto · te llevas la cifra en pantalla, en euros y con tus propios números"`, and progress `%` (`17%`) are visible
When the script switches to `EN` mid-quiz after answering question 1 and then back to `ES`
Then the quiz remains on question 2 with English copy (`"YOUR DIAGNOSTIC · Question 2 of 5"`) and restores Spanish copy cleanly
When the script completes all 5 questions and submits the contact form via `"Ver mi informe →"`
Then the browser navigates to canonical `/result`

## AC-032-27 — E2E CDP script verifies `/result` euro cost, Cal.com iframe, canonical footer hrefs, legacy `/resultado` alias, and live `ES ↔ EN` switch
Given the script reaches `/result` after completing the 5-question quiz
When inspected in `es`
Then `28.800 €`, `576`, `72`, all 4 new Spanish category names, canonical `/privacy` and `/legal` footer hrefs, and the Cal.com iframe are present
When switching `LanguageSwitcher` to `EN`
Then `Critical risk · 100/100`, all 4 English category names, English booking promise, and English `QuizFooter` labels (still pointing to `/privacy` and `/legal`) render immediately
When switching back to `ES`, Spanish copy is restored
When navigating to legacy `/resultado`
Then the result page still renders cleanly without redirecting to the landing page

## AC-032-28 — E2E CDP script confirms no horizontal overflow on desktop and mobile
Given `tests/e2e/quiz-and-cookies.e2e.ts` checks `/`, `/quiz`, and `/result` with cookie banner open
When evaluated at desktop width `1280px` and mobile width `390px`
Then `document.documentElement.scrollWidth <= window.innerWidth` holds on every checked view
And `npm run lint`, `npm run test`, and `npm run build` all exit `0`
