# AC-033: Locale in the quiz payload

## AC-033-07 — Frontend payload includes the active locale
Given a quiz submitted while the active i18n locale is `en`
When `persistAndDispatchQuiz` builds the webhook payload
Then the POSTed JSON body has `locale: 'en'`
And a submission while locale is `es` sends `locale: 'es'`

## AC-033-08 — Server parser accepts valid locale values
Given a valid quiz body with `locale: 'en'`
When `parseQuizSubmit(body)` is called
Then the returned lead has `locale: 'en'`
And a valid body with `locale: 'es'` returns `locale: 'es'`

## AC-033-09 — Legacy payload without locale defaults to Spanish
Given a valid quiz body with no `locale` field (or `locale: 'fr'`)
When `parseQuizSubmit(body)` is called
Then the returned lead has `locale: 'es'`
And the payload is still accepted (not `null`)
