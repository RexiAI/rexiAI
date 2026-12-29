# AC-037-02: Quiz Header, Language Switcher & Live In-Place Re-rendering

## AC-037-05 — Header renders skip link, brand link, and accessible ES/EN switcher
Given the `/quiz` page initializes with default `'es'` locale
When the DOM is rendered
Then a skip-to-content link (`href="#main"`) is present with Spanish text `"Saltar al contenido"`
And `.quiz-header` contains a brand link to `"/"`
And `.lang-switch` has `role="group"` with localized `aria-label`
And the `ES` button has `aria-pressed="true"` and the `EN` button has `aria-pressed="false"`.

## AC-037-06 — Live ES ↔ EN toggle on a question step preserves step, answers, and updates consent banner
Given the user starts on `/quiz` in Spanish with the cookie consent banner visible
And selects `'m365'` on question 1 to advance to question 2 (`ia_confidencial`)
When the user clicks the `EN` button in `.lang-switch`
Then the user remains on question 2 (`ia_confidencial`) with `answers.entorno === 'm365'` preserved
And `document.documentElement.lang` is `'en'`, `document.title` matches `QUIZ_MESSAGES.en.documentTitle`, and the URL query includes `lang=en`
And the skip link, progress bar (`Question 2 of 5 · 40%`), question 2 title and 4 options, back button (`"Previous question"`), and visible cookie consent banner all render in English
And the `EN` button has `aria-pressed="true"` while `ES` has `aria-pressed="false"`.

## AC-037-07 — Live ES ↔ EN toggle on the lead form preserves entered field values
Given the user has answered all 5 questions and reached `#form-screen` in Spanish
And has typed `"Marta Ruiz"` in `#quiz-nombre`, `"marta@norte.es"` in `#quiz-email`, `"600123456"` in `#quiz-telefono`, and `"Norte SA"` in `#quiz-empresa`
When the user clicks the `EN` button in `.lang-switch`
Then `#form-screen` remains visible
And the form title, subtitle, field labels, submit button, back button, legal text, and progress label (`Final step · 100%`) re-render in English
And the values in `#quiz-nombre`, `#quiz-email`, `#quiz-telefono`, and `#quiz-empresa` remain unchanged.

## AC-037-08 — Lead form validation errors use the active locale and re-translate on toggle
Given the user is on `#form-screen` with locale `'en'` and empty required fields
When the user submits `#quiz-form`
Then `#error-nombre`, `#error-email`, and `#error-telefono` display the English validation messages from `validateContactForm(..., 'en')`
And no webhook request is sent
When the user clicks the `ES` button while those validation errors are shown
Then `#error-nombre`, `#error-email`, and `#error-telefono` update to the Spanish validation messages from `validateContactForm(..., 'es')`.
