# Task 6: /login route and tabbed panel

## AC-031-29 — /login matched, trailing slash tolerated
Given pathname "/login/"
Then isLoginPath() is true; for "/" and "/loginx" it is false

## AC-031-30 — Unauthenticated shows form
Given /api/admin/session responds 401
When the /login page renders
Then a form with labelled "Usuario" and "Contraseña" inputs is shown, with no tablist and no CookieConsentBanner

## AC-031-31 — Failed login shows generic error
Given login responds 401
When the form is submitted
Then one generic error message is shown that names neither field

## AC-031-32 — Authenticated shows panel
Given /api/admin/session responds 200
When the /login page renders
Then a role="tablist" is shown with the first tab aria-selected="true"

## AC-031-33 — Arrow key moves selection
Given the panel has at least two tabs and focus on the first
When ArrowRight is pressed
Then the second tab has aria-selected="true"

## AC-031-34 — Logout returns to form
Given the panel is shown
When "Cerrar sesión" is clicked and logout responds 204
Then the login form is shown

## AC-031-35 — Not linked from public site
Then no file under src/ other than src/pages/routing.ts, src/App.tsx, the login page, and src/__tests__/ references the string "/login"
