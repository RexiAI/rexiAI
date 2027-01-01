# AC-040-03: Update internal funnel navigation targets to `/result` and `/thank-you`

## AC-040-10 — Quiz submission navigates to `/result`
Given `quiz.html` initialized via `initQuizPage` with a spy `navigate` function
When the user answers all 5 questions and submits a valid contact form
Then after `ESPERA_INFORME_MS`, `navigate` is called with `'/result'`
And `navigate` is never called with `'/resultado'`

## AC-040-11 — Cal.com booking completion navigates to `/thank-you`
Given a qualified stored funnel result on `result.html` initialized via `initResultPage` with a spy `navigate` function
When the Cal.com `bookingSuccessfulV2` handler fires with a start time
Then the appointment is persisted in storage and `AgendaReservada` is tracked
And after `BOOKING_NAVIGATION_MS`, `navigate` is called with `'/thank-you'`
And `navigate` is never called with `'/gracias'`

## AC-040-12 — Missing stored result on `/result` still redirects to `/quiz` and no legacy navigate calls remain
Given `result.html` with no stored funnel result in `localStorage`
When `initResultPage` runs with a spy `navigate` function
Then `navigate` is called with `'/quiz'`
And no source file under `src/funnel/` contains `navigate('/resultado')` or `navigate('/gracias')`
