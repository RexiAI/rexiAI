# Task 3: Quiz UI (`/quiz`) & n8n webhook submission

## AC-030-12 — InitiateCheckout fires once on answering the first question
Given the user opens `/quiz` with a mocked `window.fbq`
When the user answers question 1 and then answers question 2
Then `fbq('track', 'InitiateCheckout', { content_name: 'Diagnostico RexiAI' })` is called exactly once

## AC-030-13 — Selecting "Otro entorno" reveals the custom environment text input
Given the user is on question 1 (`entorno`) of `/quiz`
When the user selects "Otro entorno / servidores propios"
Then a text input for describing the custom environment becomes visible
And entering text enables continuing with that `entorno_otro` value stored

## AC-030-14 — Phone field is required when qualified and optional when not qualified
Given the user reaches the final contact form with a qualified (`encaja: true`) answer set
When the user submits without a phone number
Then submission is prevented with a validation error on the phone field
And given the user reaches the final contact form with `<20 empleados` (`encaja: false`)
When the user submits with name, email, and role but without a phone number
Then submission succeeds

## AC-030-15 — Completing quiz saves diag_result, posts webhook payload, and navigates to /resultado
Given `VITE_QUIZ_WEBHOOK_URL` is configured and `fetch` is mocked
When the user completes all 6 questions and submits valid contact details
Then `localStorage.diag_result` is written with score, `encaja`, `horasAnuales`, and answers
And a POST JSON request is sent to `VITE_QUIZ_WEBHOOK_URL` containing answers, `entorno_otro`, `score`, `nivel`, `horas_anuales`, UTMs, `fbp`, `fbc`, `fbclid`, `event_source_url`, and `tags`
And the app navigates to `/resultado`

## AC-030-16 — Empty or failing webhook URL does not block navigation to /resultado
Given `VITE_QUIZ_WEBHOOK_URL` is empty (or `fetch` rejects)
When the user submits the completed quiz form
Then `localStorage.diag_result` is still saved
And the app navigates to `/resultado` without throwing an unhandled error
