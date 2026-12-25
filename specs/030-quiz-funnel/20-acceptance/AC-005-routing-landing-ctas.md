# Task 5: SPA routing, landing CTAs & BookingWidget retirement

## AC-030-22 — Routing helpers recognize /quiz and /resultado defensively
Given `window.location.pathname` is `/quiz` or `/quiz/`
When `isQuizPath()` is called
Then it returns true (and false for `/` or missing pathname)
And given `window.location.pathname` is `/resultado` or `/resultado/`
When `isResultadoPath()` is called
Then it returns true (and false for `/` or missing pathname)

## AC-030-23 — App mounts Quiz and Resultado pages on their routes
Given `window.location.pathname` is `/quiz`
When `<App />` renders
Then the quiz experience is rendered instead of the landing page
And given `window.location.pathname` is `/resultado` with a valid `localStorage.diag_result`
When `<App />` renders
Then the diagnostic result page is rendered instead of the landing page

## AC-030-24 — Main landing CTAs link to /quiz
Given the user visits the landing page `/`
When the hero, navigation bar, and pricing section are rendered
Then their primary diagnostic/booking CTA links point to `/quiz` instead of `#booking`

## AC-030-25 — BookingSection retires BookingWidget and directs to /quiz and Cal.com
Given the landing page `#booking` section is rendered
Then the legacy `BookingWidget` component is no longer rendered inside `BookingSection`
And the `#booking` section provides a primary link to `/quiz` and a Cal.com booking link (`https://cal.com/daniel-bueno-pacheco-zysyj2`)
