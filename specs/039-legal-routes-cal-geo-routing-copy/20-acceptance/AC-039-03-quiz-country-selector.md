# AC-039-03: Quiz Contact Form Country Selector & Persistence

## AC-039-10 — Country selector renders with ES/EN labels and pre-selects detected country
Given `quiz.html` initializes with `/api/config` returning `{ country: 'MX' }`
When `initQuizPage` completes config load
Then `#quiz-country` exists inside `#quiz-form` with an associated `<label for="quiz-country">`
And `#quiz-country` has value `'MX'` and `#quiz-phone-prefix` has value `'+52'`
When the user switches the quiz language to `'en'`
Then `#label-country` and country option labels update to English without losing the selected value `'MX'`.

## AC-039-11 — Unknown or failed geo detection defaults country selector to `'ES'` and `'+34'`
Given `/api/config` fails or returns an unsupported country code `'ZZ'`
When `initQuizPage` initializes the contact form
Then `#quiz-country` defaults to `'ES'`
And `#quiz-phone-prefix` defaults to `'+34'`.

## AC-039-12 — Changing phone prefix syncs country until user manually overrides country
Given `#quiz-country` was auto-selected to `'ES'` and the user has not touched `#quiz-country`
When the user changes `#quiz-phone-prefix` to `'+1'`
Then `#quiz-country` updates to `'US'`
When the user then manually selects `'MX'` in `#quiz-country` (VPN override) and later changes `#quiz-phone-prefix` to `'+34'`
Then `#quiz-country` remains `'MX'`.

## AC-039-13 — Confirmed country is persisted in `FunnelStoredResult` and submitted in quiz payload
Given a user completes the 5 quiz questions, confirms `#quiz-country = 'MX'`, and submits valid contact details
When `prepareQuizSubmission` runs
Then the stored `FunnelStoredResult` in `localStorage` contains `country: 'MX'`
And the payload built by `buildQuizPayload` contains `country: 'MX'`.

## AC-039-14 — Reading legacy `FunnelStoredResult` without `country` remains backwards-compatible
Given `localStorage` contains an existing valid `FunnelStoredResult` JSON object with no `country` property
When `readFunnelResult()` runs
Then it returns the parsed result without error and `result.country` is `undefined`.
