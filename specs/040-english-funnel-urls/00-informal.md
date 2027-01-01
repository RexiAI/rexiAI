# 040 — English funnel URLs and filenames (`/result`, `/thank-you`)

Rename all remaining Spanish funnel routes and filenames to clean, consistent English names while keeping backward-compatible 301 redirects so existing bookmarks, Meta Ads links, and Cal.com redirects never break:

1. **HTML entrypoints & public URLs**:
   - Rename `resultado.html` → `result.html` (served at `/result`).
   - Rename `gracias.html` → `thank-you.html` (served at `/thank-you`).
   - Update `vite.config.ts` (`rollupOptions.input`) and `src/funnel/routes.ts` to map `/result` → `/result.html` and `/thank-you` → `/thank-you.html` (keep dev middleware compatibility for `/resultado` and `/gracias` if needed).
   - Update `vercel.json` redirects: permanent 301 redirects from `/resultado` → `/result` and `/gracias` → `/thank-you` (removing the old `/result` → `/resultado` redirect).
   - Update internal redirects/links in the funnel (`src/funnel/quizPageSubmit.ts`, `src/funnel/quizFlow.ts`, `src/funnel/resultPage.ts`, `src/funnel/thankYouPage.ts`, etc.) to navigate to `/result` and `/thank-you`.
2. **Funnel source filenames & exported symbols (`src/funnel/`)**:
   - `resultadoContent.ts` (or `resultadoCopy.ts`) → `resultContent.ts` (`RESULT_CONTENT`, `PERSONA`, `firstName`, `levelLabel`)
   - `resultadoInsights.ts` → `resultInsights.ts`
   - `resultadoNoEncaja.ts` → `resultDisqualified.ts`
   - `resultadoPage.ts` → `resultPage.ts`
   - `resultadoPage.css` → `resultPage.css`
   - `resultadoPageView.ts` → `resultPageView.ts`
   - `graciasPage.ts` → `thankYouPage.ts`
   - `graciasPage.css` → `thankYouPage.css`
3. **Preserve behavior & tracking**:
   - Keep all Meta Pixel events (`VeAgenda`, `VeCalendario`, `ResultadoSinFecha`, `ResultadoNoEncaja`, `PageView`) and Cal.com embed behavior unchanged.
   - Update all affected unit/acceptance/E2E tests so the full test suite, lint, build, and design-principles checks pass cleanly.
