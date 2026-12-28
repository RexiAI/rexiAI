# AC-033: Remove direct Meta CAPI from Vercel and update docs

## AC-033-35 — Valid submission never calls Meta CAPI
Given `META_CAPI_TOKEN` is set in the environment and all new channels are configured
When `handleQuizSubmit` handles a valid POST
Then no fetch call URL contains `graph.facebook.com`
And no fetch call targets any Meta Conversions API endpoint

## AC-033-36 — Meta CAPI module and references are deleted
Given the `api/` source tree
When it is searched for `graph.facebook.com`, `META_CAPI_TOKEN` and `metaCapi`
Then zero matches exist
And the file `api/_lib/quiz/metaCapi.ts` does not exist

## AC-033-37 — .env.example and README document the new flow
Given `.env.example` and `README.md`
When read
Then neither contains `META_CAPI_TOKEN`
And `.env.example` still contains `META_PIXEL_ID`
And `README.md` describes Make as the CRM/Meta orchestrator and Resend as the sender of both the operator notice and the visitor diagnostic email

## AC-033-38 — Browser pixel and front-end Meta events are untouched
Given `index.html` and the front-end tracking modules
When inspected
Then the Meta Pixel init/`PageView` and noscript image remain
And `InitiateCheckout` and `VeCalendario` front-end event helpers remain unchanged
And `CompleteRegistration` is not fired from the browser
