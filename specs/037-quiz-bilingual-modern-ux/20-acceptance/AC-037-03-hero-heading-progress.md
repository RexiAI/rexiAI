# AC-037-03: Step-1-Only Hero, Heading Hierarchy & Compact Progress Bar

## AC-037-09 — Step 1 shows centered `.quiz-hero` and omits legacy eyebrow pill and SVG illustration
Given the `/quiz` page initializes on step 1 (`stepIndex === 0`)
When the DOM is inspected
Then `#quiz-hero` is visible (`hidden === false`) with an `<h1>` containing the lead and accent span plus a subtitle
And `#question-title` is rendered as an `<h2>`
And no `.funnel-eyebrow`, `.funnel-eyebrow__dot`, or `.funnel-illustration` element exists in the document.

## AC-037-10 — Steps 2–5 hide `.quiz-hero` and promote the question card title to `<h1>`
Given the user is on step 1 (`stepIndex === 0`)
When the user selects `'m365'` to advance to step 2 (`stepIndex === 1`)
Then `#quiz-hero` is hidden (`hidden === true`)
And `#question-title` is rendered as an `<h1>` with question 2's localized title
And there is exactly one visible `<h1>` in the document.

## AC-037-11 — Compact `.quiz-progress` updates across steps 1–5 with native `<progress>`
Given the user steps through questions 1 through 5 in Spanish (and in English)
When each step renders
Then `#progress` is visible with eyebrow `"TU DIAGNÓSTICO"` (ES) or `"YOUR DIAGNOSTIC"` (EN)
And `#progress-text` shows `"Pregunta X de 5 · Y%"` (ES) or `"Question X of 5 · Y%"` (EN) for `X = 1..5` and `Y = 20, 40, 60, 80, 100`
And `#progress-bar` is a native `<progress>` element with `max="100"` and `value` equal to `Y`.

## AC-037-12 — Progress bar stays visible on the lead form and hides on exit and preparing screens
Given the user completes all 5 questions and reaches `#form-screen`
When `#form-screen` renders
Then `#quiz-hero` is hidden, `#progress` is visible with `"Último paso · 100%"` (ES) or `"Final step · 100%"` (EN), and `#progress-bar` has `value="100"`
When the user submits a valid form and `#prep-screen` renders
Then `#progress` and `#quiz-hero` are hidden
When instead a user chooses `'otro'` on question 1 and `#exit-screen` renders
Then `#progress` and `#quiz-hero` are hidden.
