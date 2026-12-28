# AC-033: Make webhook client and payload contract

## AC-033-01 — Make payload carries every required CRM field with safe defaults
Given a parsed quiz lead with every optional field empty (`empresa: ''`, `telefono: ''`, `disqualify_reason: ''`, `tags: []`, empty attribution)
When `buildMakePayload(lead)` is called
Then the returned object has the keys `nombre`, `empresa`, `email`, `telefono`, `rol`, `answers`, `score`, `nivel`, `encaja`, `horas_anuales`, `dias_laborables_anuales`, `coste_oportunidad`, `disqualify_reason`, `entorno_otro`, `tags`, `locale`, `utm_source`, `utm_medium`, `utm_campaign`, `fbclid`, `fbp`, `fbc`, `event_source_url`
And every value is a string, number, boolean, array or object — no key is `undefined` and `JSON.stringify(payload)` contains no `null` for those keys

## AC-033-02 — Make payload preserves raw email/phone and attribution for Make-side hashing
Given a parsed lead with `email: 'ana@acme.es'`, `telefono: '+34 600 123 456'`, `utm_source: 'meta'`, `fbclid: 'fb.1.click'`, `fbp: 'fb.1.1700000000.42'`, `fbc: 'fb.1.1700000000.click123'`, `event_source_url: 'https://www.rexi-ai.com/quiz'`, `locale: 'en'`
When `buildMakePayload(lead)` is called
Then `email` is `'ana@acme.es'` and `telefono` is `'+34 600 123 456'` (unhashed)
And the attribution fields and `locale` match the lead
And the payload contains no Meta token, API key or secret field

## AC-033-03 — Make delivery is a single POST with JSON content type, bounded timeout and no retry
Given `MAKE_QUIZ_WEBHOOK_URL` is `https://hook.make.example/quiz`
And a fetch double resolves `{ ok: true }`
When `sendQuizLeadToMake(lead, fetchDouble)` is called
Then fetch is called exactly once with that URL and method `POST`
And the request headers include `Content-Type: application/json`
And the init includes an `AbortSignal` (timeout bounded to 4000 ms)
And the JSON body equals `buildMakePayload(lead)`

## AC-033-04 — Unset or blank MAKE_QUIZ_WEBHOOK_URL skips the network call
Given `MAKE_QUIZ_WEBHOOK_URL` is unset or whitespace-only
When `sendQuizLeadToMake(lead, fetchDouble)` is called
Then it resolves `false`
And `fetchDouble` is never called

## AC-033-05 — Make delivery failure is contained and never logs URL or lead data
Given `MAKE_QUIZ_WEBHOOK_URL` is set
And a fetch double rejects or returns `{ ok: false }`
When `sendQuizLeadToMake(lead, fetchDouble)` is called
Then it resolves `false` without throwing
And console error/log output (if any) contains neither the webhook URL nor the lead's email or phone

## AC-033-06 — .env.example and README document the server-side Make variable
Given the repository files
When `.env.example` and `README.md` are read
Then `.env.example` contains `MAKE_QUIZ_WEBHOOK_URL=` with an empty value and a server-side comment
And no `VITE_MAKE` variable exists in `.env.example`
And `README.md` names `MAKE_QUIZ_WEBHOOK_URL` and its purpose (Make receives quiz leads)
