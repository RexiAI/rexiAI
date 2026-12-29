# AC-037-04: "Pregunta anterior" Navigation & Selected-Option Restoration

## AC-037-13 — Back button visibility and localized label on steps 1–5
Given the `/quiz` page initializes on step 1 (`stepIndex === 0`)
When the user views step 1
Then `#back-btn` inside `.quiz-nav` is hidden (`hidden === true`)
When the user selects `'m365'` to advance to step 2
Then `#back-btn` is visible (`hidden === false`), has class `btn-secondary`, and displays `"Pregunta anterior"` in ES or `"Previous question"` in EN.

## AC-037-14 — Navigating back to step 1 restores `.quiz-hero`, `<h2>`, and selected option
Given the user selected `'m365'` on step 1 and is now on step 2
When the user clicks `#back-btn`
Then step 1 (`entorno`) renders again with `#quiz-hero` visible (`hidden === false`) and `#question-title` as `<h2>`
And `#back-btn` is hidden again
And the `'m365'` `.quiz-option` button has `aria-pressed="true"` and class `quiz-option--selected`
And the other 3 option buttons have `aria-pressed="false"`.

## AC-037-15 — Navigating back from the lead form returns to step 5 with answer selected
Given the user has answered all 5 questions (choosing `'3-meses'` on question 5) and is on `#form-screen`
When the user clicks `#form-back`
Then `#form-screen` is hidden and `#question-card` renders question 5 (`urgencia`)
And `#progress` is visible showing step 5 (`5 de 5 · 100%` in ES or `5 of 5 · 100%` in EN)
And the `'3-meses'` `.quiz-option` button has `aria-pressed="true"` and class `quiz-option--selected`.

## AC-037-16 — Navigating back from the exit screen resets answers and restores step 1
Given the user selected `'otro'` on question 1 and is on `#exit-screen`
When the user clicks `#exit-back`
Then `#exit-screen` is hidden and step 1 (`entorno`) renders with `#quiz-hero` and `#progress` visible
And all 4 option buttons on step 1 have `aria-pressed="false"` and none has `quiz-option--selected`.
