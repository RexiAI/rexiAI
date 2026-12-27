# AC-032-01: Cookie consent banner copy (ES/EN) & bilingual footer revocation

## AC-032-01 — Default Spanish banner displays updated analytics copy with confirmed outline/solid equal buttons
Given no cookie consent decision is stored in `localStorage`
And the active locale is `es`
When the site renders `CookieConsentBanner`
Then a region labelled `"Preferencias de cookies"` is visible
And the title reads `"Usamos cookies analíticas para mejorar tu experiencia"`
And the body reads `"Utilizamos cookies analíticas y de medición para entender cómo usas la web, medir nuestras campañas y mejorar tu experiencia. Puedes aceptarlas o rechazarlas en cualquier momento."`
And a link `"Política de Privacidad"` points to `"/privacy"`
And `"Rechazar"` (outline `--color-white` / `--color-accent-border`) and `"Aceptar"` (solid `--color-accent` / `--color-white`) render side-by-side in the first layer with `min-height >= 44px`, identical padding, `font-size`, and `font-weight`

## AC-032-02 — English banner displays matching EN analytics copy and policy link
Given no cookie consent decision is stored in `localStorage`
And the active locale is `en`
When the site renders `CookieConsentBanner`
Then a region labelled `"Cookie preferences"` is visible
And the title reads `"We use analytics cookies to improve your experience"`
And the body reads `"We use analytics and measurement cookies to understand how you use the site, measure our campaigns, and improve your experience. You can accept or reject them at any time."`
And a link `"Privacy Policy"` points to `"/privacy"`
And `"Reject"` and `"Accept"` render side-by-side in the first layer

## AC-032-03 — Meta Pixel stays blocked before consent and after rejection, and loads only after acceptance
Given no consent decision is stored in `localStorage`
When `CookieConsentBanner` mounts
Then `loadMetaPixel` is not invoked and no `connect.facebook.net` script tag is injected
When the user clicks `"Rechazar"`
Then `localStorage.rexi_cookie_consent` is `"rejected"`, the banner hides, and Meta Pixel remains unloaded
When consent is cleared and the user clicks `"Aceptar"`
Then `localStorage.rexi_cookie_consent` is `"accepted"`, the banner hides, and `loadMetaPixel` runs

## AC-032-04 — Footer trigger revokes consent and reopens the banner in ES and EN
Given `localStorage.rexi_cookie_consent` is `"accepted"` and `CookieConsentBanner` is hidden
When the user clicks `"Preferencias de cookies"` in `Footer` (locale `es`) or `"Cookie preferences"` in `Footer` (locale `en`)
Then `localStorage.rexi_cookie_consent` is removed
And `CONSENT_CHANGE_EVENT` is dispatched on `window`
And `CookieConsentBanner` renders again immediately
And `Footer` still renders exactly 2 `a.footer__link` anchor elements

## AC-032-05 — QuizFooter is fully bilingual (links, hrefs, revocation button) and privacy disclosure stays dash-free
Given `localStorage.rexi_cookie_consent` is `"rejected"`
When `QuizFooter` renders in locale `es`
Then it shows `"Política de privacidad"` (`/privacy`), `"Aviso legal"` (`/legal`), and button `"Preferencias de cookies"`
When `QuizFooter` renders in locale `en`
Then it shows `"Privacy policy"` (`/privacy`), `"Legal notice"` (`/legal`), and button `"Cookie preferences"`
When the user clicks that button
Then `localStorage.rexi_cookie_consent` is removed and `CookieConsentBanner` renders again
And `src/content/analyticsDisclosure.ts` still contains `Meta Platforms Ireland Ltd.`, `Vercel Web Analytics`, and `6.1.f` with zero en-dash or em-dash characters
