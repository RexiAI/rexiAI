# AC-026-03: Responsive layout and UX-law CSS

## AC-026-08 — Hero typography is fluid with no fixed media jump

Given `src/App.css` and `src/index.css`
When the `.hero-title` and media-query CSS rules are inspected
Then `.hero-title` declares `font-size: clamp(`
And no `@media` block declares a fixed `font-size` on `.hero-title`

## AC-026-09 — CTAs wrap and content is overflow-safe

Given `src/App.css` and `src/index.css`
When CTA and root CSS rules are inspected
Then none of `.hero-cta--primary`, `.hero-cta--secondary`, `.pricing__cta`, or `.contact__cta` contains `white-space: nowrap`
And the CSS contains a `max-width: 100%` guard for images
And the CSS declares `overflow-wrap: break-word` or `overflow-wrap: anywhere` for landing text

## AC-026-10 — Mobile touch targets are at least 44 px

Given `src/App.css`
When mobile media-query rules are inspected
Then a `max-width: 640px` (or smaller) media query gives `.nav-link`, `.lang-btn`, `.about__link`, and `.footer__link` a minimum target of at least `44px`

## AC-026-11 — Design tokens, focus, reduced-motion, and no inline styles remain

Given the source tree and CSS
When tokens and accessibility rules are inspected
Then `src/index.css` still defines the locked palette and radius tokens (`--color-accent: #0f3d5e`, `--radius-md: 8px`, and the ink/surface tokens)
And `src/App.css` still contains a `:focus-visible` outline rule and a `prefers-reduced-motion` media rule
And no `.tsx` component under `src/components/` contains a `style={` attribute
And `15-design.md` contains a Design Read, dial values, and a Design Laws table with concrete consequence and reviewer-check columns for Fitts, Hick, Miller, Jakob, Doherty, Proximity/Gestalt, Von Restorff, Serial Position, Peak-End, and Aesthetic-Usability
