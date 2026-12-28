# 033-make-crm-diagnostic-email

> Spec pipeline archive. Original source: `specs/033-make-crm-diagnostic-email/` (deleted by this script).
> Archived: 2026-12-28

## Original ask

# Spec 033 — CRM con Make/Airtable y correo de diagnóstico al visitante (RexiAI)

## Contexto y objetivo

Estamos implementando en RexiAI el backend del embudo de la lección «3. Implementación Embudo II» del curso IA Founders Accelerator. Hoy `/quiz` envía el lead a `POST /api/quiz-submit`; esa función de Vercel manda un aviso interno por Resend y, después, dispara directamente `CompleteRegistration` a Meta Conversions API. La rama `no encaja` tiene su propio endpoint para el formulario opcional de seguimiento.

El objetivo es que **Make sea el único orquestador del CRM y de las conversiones** (Airtable + Meta CAPI) para los leads del quiz de RexiAI, y que **cada visitante que completa el diagnóstico reciba por email su informe con una estética premium oscura y dorada**, inspirada en el correo de automatizado.es que se enseña en el vídeo. La entrega la hace el propio código de la web con Resend.

Decisiones ya tomadas con el usuario:

- Make recibe el lead, crea el contacto en Airtable, crea la oportunidad solo si cualifica y es quien envía los eventos a Meta. Se retira el envío directo a Meta desde Vercel para que no haya eventos duplicados.
- Resend sigue siendo el proveedor de email de la web. El plan gratuito de Resend (3.000 emails/mes y 100/día) es suficiente para este uso; Make no gestiona el correo del visitante.
- El único correo que se rediseña/añade es **el de diagnóstico al visitante**. El aviso interno de operador que ya existe se mantiene como está; no se añaden correos de reunión agendada ni de otro tipo.
- El correo se envía siempre que un visitante completa el quiz, encaje o no encaje. El formulario opcional de la rama `no encaja` no envía ese correo.
- La configuración real de Airtable, Make, Cal.com, Meta y Vercel es operativa y la hace el asistente en esas cuentas; los secretos nunca se guardan en el repositorio. Este documento describe lo que el código de RexiAI debe hacer para que esa configuración funcione.

## 1. Integración saliente con Make

- El endpoint `POST /api/quiz-submit` debe reenviar cada lead válido a un webhook de Make, de servidor a servidor. La URL se configura en una variable de entorno **de servidor** nueva, por ejemplo `MAKE_QUIZ_WEBHOOK_URL` (nunca prefijada con `VITE_`, nunca hardcodeada y nunca registrada en logs). En `.env.example` aparece vacía y en la documentación se explica para qué sirve.
- Para cada petición válida se hace **una sola** llamada `POST` a esa URL con `Content-Type: application/json`. La respuesta de Make es rápida; la llamada debe tener un timeout acotado (el mismo orden que los webhooks existentes de la casa, 4–8 s) y no debe reintentar automáticamente para no duplicar contactos.
- Se reenvían tanto los leads que encajan como los que no encajan (Make decide qué hacer con cada uno). Una petición inválida (400) o con método incorrecto (405) no llama a Make. La rama `no encaja` (`/api/quiz-noencaja`) no se reenvía a Make en esta spec.
- El cuerpo enviado a Make es el payload del quiz ya validado, con los campos que Make necesita para crear el contacto y calcular la oportunidad: nombre, empresa, email, teléfono, rol, respuestas, score, nivel, encaja, horas anuales, días laborables anuales, coste de oportunidad, motivo de descarte, `entorno_otro`, etiquetas, atribución (UTM, `fbclid`, `fbp`, `fbc`, URL de origen) y el idioma del diagnóstico. Los campos que falten en un lead concreto se envían vacíos o con el valor por defecto que ya use el parser, nunca `undefined` sin serializar. Se admiten campos extra que el frontend ya manda hoy.
- El payload debe bastar para que el escenario «QUIZ AUTOMATION» de Make, configurado por el asistente, rellene Airtable y mande a Meta los datos del lead. En particular, como Meta exige datos personales normalizados y hasheados, el contrato con Make debe incluir el email y el teléfono tal como los envía hoy el quiz (Make se encarga del hash y del envío); no se manda ningún token de Meta desde la web.
- Si `MAKE_QUIZ_WEBHOOK_URL` no está configurada, el comportamiento debe ser explícito y comprobable: el lead no se pierde silenciosamente y el endpoint responde error de configuración (503) o, como mínimo, un fallo de entrega controlado; el correo interno y el correo al visitante se intentan igualmente si sus credenciales están. No debe romperse la respuesta al frontend de forma que impida ver el resultado del quiz.
- Las entregas son independientes: el fallo del correo al visitante no debe impedir el aviso interno ni el envío a Make; el fallo de Make no debe impedir los correos. El endpoint debe intentar todos los canales antes de responder e informar del resultado de cada uno de forma acotada y sin datos personales ni secretos (por ejemplo flags booleanos `crmSent`, `visitorEmailSent`, `operatorEmailSent`). El estado HTTP y el cuerpo de error deben ser coherentes con los tests existentes o actualizarse junto con ellos.

## 2. Retirada del envío directo a Meta desde Vercel

- `api/quiz-submit.ts` deja de invocar la función que manda `CompleteRegistration` a `graph.facebook.com`. Se elimina el módulo de CAPI directo si ya no lo usa nadie y se actualizan tests, `.env.example`, README y textos de la app que dijeran que Vercel envía los eventos a Meta.
- `META_CAPI_TOKEN` deja de ser una variable necesaria en el runtime de Vercel; el token se usará solo en la configuración de Make. El píxel del navegador y sus eventos de front (PageView, InitiateCheckout, VeCalendario…) no se tocan.
- No debe quedar ninguna llamada de red a `graph.facebook.com` desde las funciones de Vercel. Las pruebas deben comprobar que una petición válida a `/api/quiz-submit` no hace ninguna llamada a Meta.

## 3. Correo de diagnóstico al visitante

### Comportamiento

- Al completar el quiz con éxito se renderiza un **informe de diagnóstico para el lead** y se envía con Resend a `lead.email` (el visitante), no al buzón del operador. El aviso interno actual al operador (destino `OPERATOR_EMAIL`/`EMAIL_TO`) se sigue enviando igual que antes, con su asunto y formato actuales.
- El remitente del correo al visitante es el remitente verificado de RexiAI que ya usa la app (`RESEND_FROM` o `EMAIL_FROM`; el valor de producción es `RexiAI <info@rexi-ai.com>`). El `reply_to` del correo al visitante es el buzón real de la empresa (`info@rexi-ai.com`, configurable con la variable de entorno existente que corresponda), nunca el email del propio visitante.
- Se envía para `encaja: true` y para `encaja: false`. El contenido debe ser el diagnóstico real del visitante usando los datos ya calculados en el servidor (no una plantilla genérica): como mínimo nombre de pila, score, nivel, coste de oportunidad anual formateado en euros, horas anuales y días laborables anuales. En la rama que no encaja el tono es honesto y no comercial; no se inventa una oportunidad ni se promete nada.
- El idioma del correo sigue al idioma en que el visitante hizo el quiz (español por defecto; inglés si lo hizo en inglés). Hoy el payload del quiz no lleva el idioma: si hace falta, se añade `locale` al payload generado por el frontend y al tipo del servidor, manteniendo compatibilidad con payloads antiguos sin ese campo.
- Todos los datos introducidos por el usuario que se interpolen en HTML o texto se escapan correctamente. Los valores ausentes tienen un fallback razonable. El asunto no permite inyección de cabeceras. No se incluyen etiquetas internas, motivos de descarte crudos, tokens, UTMs ni datos de tracking del operador en el correo al visitante.

### Diseño del correo (superficie visual a rediseñar)

Referencia: el correo de automatizado.es que el ponente abre en Gmail en el minuto ~05:35 del vídeo de la lección. Es un informe con formato editorial, muy distinto de las líneas `<p>` del aviso interno actual.

- **Estética general:** fondo exterior casi negro; tarjeta central oscura (tonos negro/azulado muy profundo, no blanco) de unos 600–640 px de ancho máximo, centrada, con mucho aire y bordes redondeados en los bloques; acentos en dorado cálido (#C8A96A o similar) para antetítulos, etiquetas y filetes; texto principal en blanco roto y secundario en gris azulado/lila claro. Se recrea el lenguaje visual de la referencia adaptado a RexiAI: logo y nombre RexiAI, no se copia la marca AUTOMATIZADO ni sus textos.
- **Cabecera:** icono/logo de RexiAI (el logo público de la web) y nombre de marca con espaciado amplio. Si las imágenes no cargan, el nombre textual debe seguir siendo legible.
- **Bloque de apertura:** antetítulo en versalitas doradas «TU DIAGNÓSTICO»; titular en tipografía serif elegante con el nombre del visitante, del estilo «Daniel, aquí tienes tu informe»; párrafo breve que explique que es una estimación con sus propias respuestas y no una auditoría.
- **Caja destacada:** recuadro ligeramente más claro que la tarjeta, con etiqueta dorada en mayúsculas espaciadas («COSTE DE OPORTUNIDAD ANUAL»), la cifra grande en euros con formato español y una frase de apoyo que destaque en negrita las horas al año que representan.
- **Resumen del diagnóstico:** filas etiqueta/valor con separación clara para el nivel de trabajo evitable y la puntuación; incluir los indicadores anteriores con la nomenclatura y los textos localizados que ya usa la página de resultado de RexiAI. Se puede incluir una lectura breve del resultado adecuada a cada rama, sin inventar cifras.
- **Cierre:** pie discreto con una frase de por qué recibe el correo y enlace a rexi-ai.com (y aviso legal/enlace a la política de privacidad si encaja con el estilo). Nada de pies de “email de sistema” genéricos ni texto interno.
- **Compatibilidad:** HTML de email autocontenido, con estilos inline y/o `<style>` progresivo, maquetación basada en tablas, ancho fluido para móvil, sin JavaScript, sin fuentes externas obligatorias (usar pilas serif y sans del sistema con fallback), imágenes con `alt` y texto alternativo. Debe verse bien con imágenes bloqueadas y en modo oscuro de Gmail. Incluir versión `text` completa y coherente, `subject` específico del diagnóstico (con el nombre o la marca) y un preheader útil. No incrustar recursos locales ni rutas relativas: el logo debe usar una URL pública absoluta de RexiAI.
- **Tamaño y limpieza:** el HTML resultante debe ser determinista y manejable (sin frameworks de email nuevos si no son imprescindibles). Se valoran helpers puros y testeables por secciones.

## 4. Resultado esperado del embudo (contexto operativo)

Con la configuración externa que hará el asistente: el visitante completa el quiz → Vercel valida → envía el correo de diagnóstico al visitante y el aviso interno → Make recibe el lead y crea el contacto en Airtable → Meta recibe los eventos desde Make → si cualifica se crea la oportunidad y se dispara la siguiente fase del escenario → cuando agenda en Cal.com, su webhook actualiza el contacto en Airtable a «Agendado». El código de esta spec es responsable de la primera parte (captura, correos y reenvío fiable a Make); la configuración de escenarios, base, calendario y variables de entorno de producción se verifica aparte.

## 5. Fuera de alcance

- No se cambian preguntas, scoring, diseño de la web, rutas ni la página de resultado.
- No se rediseña el aviso interno actual, ni se añaden correos de reunión agendada, ni se tocan los correos de facturación/booking existentes.
- No se versiona ninguna credencial real ni se crean/rotan tokens desde el código.
- No se hace merge ni push a `main`; el SDLC termina en PR en borrador para revisión humana.

## Criterios de calidad

- Todo el código nuevo queda cubierto por tests unitarios y de integración en el framework existente (Vitest), con los IDs de aceptación que genere la fase de spec.
- `npm run lint`, `npm run test` y `npm run build` en verde; complejidad ciclomática ≤6 y sin secretos hardcodeados.
- La documentación de variables de entorno refleja el nuevo flujo (Make sí, CAPI directo no; Resend para los dos correos).

## Tasks

# 033 — Make CRM + visitor diagnostic email: tasks

Scenario IDs: `AC-033-01`..`AC-033-38`, one file per task in `20-acceptance/` (file prefix = task number).
Design artifact: `15-design.md` (visitor diagnostic email surface — Tasks 3 and 4).

Env vars touched by this spec:
- `MAKE_QUIZ_WEBHOOK_URL` — new server-side Make webhook URL (never `VITE_`, never hardcoded, never logged). Empty in `.env.example`.
- `META_CAPI_TOKEN` — removed from Vercel runtime, `.env.example`, README. `META_PIXEL_ID` stays (browser pixel).
- `RESEND_API_KEY`, `RESEND_FROM` / `EMAIL_FROM`, `OPERATOR_EMAIL` / `EMAIL_TO` — existing Resend config, now used for both the operator notice and the visitor diagnostic email.
- Visitor email `reply_to` mailbox: `info@rexi-ai.com`, configurable through existing `VITE_LEGAL_EMAIL` when set — see Open questions.

Quality constraints across all tasks:
- Cyclomatic complexity ≤ 6 per function; small, modular, pure helpers where possible.
- `npm run lint`, `npm run test`, `npm run build` green; no hardcoded secrets or PII in logs or response bodies.
- Existing operator notice keeps its exact subject, text, HTML and `reply_to` (lead email).

## Task 1 — Make webhook client and payload contract
Module `api/_lib/quiz/makeWebhook.ts` (`buildMakePayload`, `readMakeWebhookUrl`, `sendQuizLeadToMake`).

- `readMakeWebhookUrl()` reads `process.env.MAKE_QUIZ_WEBHOOK_URL`, trims it, and returns `''` when unset.
- `buildMakePayload(lead: QuizSubmitPayload)` returns a plain object with every key always present (never `undefined`): `nombre`, `empresa`, `email`, `telefono`, `rol`, `answers`, `score`, `nivel`, `encaja`, `horas_anuales`, `dias_laborables_anuales`, `coste_oportunidad`, `disqualify_reason`, `entorno_otro`, `tags`, `locale`, and attribution `utm_source`, `utm_medium`, `utm_campaign`, `fbclid`, `fbp`, `fbc`, `event_source_url`. Missing scalar fields fall back to the parser defaults (`''`, `0`, `false`, `[]`, `{}`).
- `email` and `telefono` are sent as received by the quiz (unhashed); no Meta token or credential is included.
- `sendQuizLeadToMake(lead, fetchImpl)` makes exactly one `POST` to the configured URL with `Content-Type: application/json`, an `AbortSignal.timeout(4000)` (bounded 4–8 s), no retry; returns `false` when URL is blank or the request throws / is non-2xx; when URL is blank it performs no network call.
- The URL and payload are never logged.
- `.env.example` gains `MAKE_QUIZ_WEBHOOK_URL=` (empty, server-side comment, not `VITE_`) and `README.md` documents its purpose.

## Task 2 — Locale in the quiz payload (frontend + server parser)
Files `src/domain/quizWebhook.ts`, `src/pages/quizSubmission.ts`, `src/pages/useQuizFlow.ts`, `api/_lib/quiz/parseQuizSubmit.ts`.

- Frontend `buildQuizWebhookPayload` emits `locale: 'es' | 'en'`, threaded from the active `useI18n()` locale through `persistAndDispatchQuiz`.
- `QuizSubmitPayload` gains `locale: 'es' | 'en'`; `parseQuizSubmit` reads `locale`, accepts only `'es'` or `'en'`, and defaults to `'es'` when absent or invalid (backward compatible with old payloads).
- `parseQuizSubmit` still returns `null` for the same invalid inputs as before (missing name, bad email, score out of 0..100).

## Task 3 — Visitor diagnostic email content (both branches, ES/EN, escaping, redaction)
Module `api/_lib/quiz/visitorDiagnosticEmail.ts` exporting `buildVisitorDiagnosticEmail(lead: QuizSubmitPayload): RenderedEmail` (pure, deterministic).

- `to` is the visitor (`lead.email`), `from` uses the existing RexiAI sender (`RESEND_FROM` / `EMAIL_FROM`, default `RexiAI <info@rexi-ai.com>`), `replyTo` is the company mailbox (`info@rexi-ai.com`, env-overridable), never the visitor's own email.
- Content uses the real server-calculated values: first name, score, localized nivel label, `coste_oportunidad` formatted with `formatEuroAmount`, `horas_anuales`, `dias_laborables_anuales`; localized labels re-use the naming/texts of the `/result` page (`RESULT_QUALIFIED_COPY` metrics, localized fit-level badge wording).
- Sent for both `encaja: true` and `encaja: false`; the non-qualified branch is honest and non-commercial (no invented opportunity figure, no booking CTA/promise).
- Language follows `lead.locale` (Spanish default, English for `'en'`).
- Every user-supplied value interpolated into HTML goes through `escapeHtml`; plain-text version contains raw values; `subject` strips CR/LF and control characters (no header injection) and names the diagnostic (visitor name or RexiAI brand).
- Missing optional values (empty nombre, empresa, nivel, zero metrics) render readable fallbacks (`Hola` / `Hello` greeting, localized unknown level, `0 €`).
- Visitor email contains no internal `tags`, no raw `disqualify_reason`, no UTM/`fbclid`/`fbp`/`fbc`/`event_source_url`, no tokens, no operator-only fields.

## Task 4 — Visitor diagnostic email HTML/text layout and visual design
Module(s) under `api/_lib/quiz/` (pure section helpers) implementing `15-design.md` for the visitor email; `RenderedEmail.html` / `.text` / `.subject` / preheader.

- Dark/gold editorial shell from `15-design.md`: near-black outer background, centered dark card max-width 600–640 px, warm gold accent (#C8A96A), off-white primary text, muted grey-lilac secondary text, rounded blocks.
- Header with RexiAI logo (`https://www.rexi-ai.com/logo.png`, absolute public URL, `alt="RexiAI"`) plus textual brand name readable with images blocked.
- Opening block: gold uppercase eyebrow «TU DIAGNÓSTICO», serif headline with the visitor's first name, short paragraph stating it is an estimate from their own answers, not an audit.
- Highlight box: slightly lighter panel, gold uppercase label «COSTE DE OPORTUNIDAD ANUAL», large Spanish-formatted euro figure, supporting line with the annual hours in bold.
- Summary block: label/value rows for nivel and puntuación plus the localized indicators from `/result` (annual cost, manual hours, equivalent working days, exposure index); branch-appropriate short reading without invented figures.
- Footer: why the email was received, link to `https://www.rexi-ai.com` and the privacy policy URL; no generic "system email" copy.
- Compatibility: table-based layout, inline styles plus progressive `<style>`, max-width fluid on mobile, no JavaScript, no external fonts (system serif/sans stacks with fallbacks), images with `alt`, dark-mode-friendly (`color-scheme`/`supported-color-schemes`), hidden preheader, complete coherent `text` version, no relative/local resource URLs, deterministic output, no em-dashes in copy.

## Task 5 — Resend delivery for both emails
Module `api/_lib/quiz/resendEmail.ts`.

- Config reads `RESEND_API_KEY`, sender `RESEND_FROM || EMAIL_FROM || onboarding@resend.dev`, operator recipient `OPERATOR_EMAIL || EMAIL_TO`, company reply mailbox (`VITE_LEGAL_EMAIL || info@rexi-ai.com`).
- Generic send helper accepts explicit `to` and uses `RenderedEmail.replyTo`; both the operator notice and the visitor diagnostic go through the same Resend endpoint (`https://api.resend.com/emails`).
- Operator email payload is byte-identical to today (subject `[RexiAI Quiz] …`, `<p>` body, `to: [operator]`, `reply_to: lead.email`).
- Visitor email payload has `to: [lead.email]` and `reply_to` = company mailbox (never `lead.email`).
- Resend error logging stays bounded (`[quiz-email] Resend HTTP <status>: <≤300 chars>`) and never logs the API key, the webhook URL or PII.

## Task 6 — `/api/quiz-submit` independent channel orchestration
File `api/quiz-submit.ts`.

- Order: method check (405) → payload validation (400) → read configs → attempt every configured channel (visitor email, operator email, Make) before responding → respond with per-channel result flags.
- 405 and 400 perform **zero** outbound network calls.
- Success (all configured channels attempted and succeeded): `200 { ok: true, crmSent, visitorEmailSent, operatorEmailSent }`, all `true`.
- Channels are independent: visitor email failure does not prevent operator email or Make; operator email failure does not prevent visitor email or Make; Make failure does not prevent either email. All three are always attempted when their config exists.
- `encaja: false` submissions hit the same three channels.
- Missing `MAKE_QUIZ_WEBHOOK_URL`: emails still attempted; response `503` with `{ error: { code: 'MAKE_NOT_CONFIGURED', message }, crmSent: false, visitorEmailSent, operatorEmailSent }`.
- Missing Resend config: Make still attempted when configured; response `503` with `{ error: { code: 'EMAIL_NOT_CONFIGURED', message }, crmSent, visitorEmailSent: false, operatorEmailSent: false }`. When both configs are missing, `EMAIL_NOT_CONFIGURED` wins (checked first) and no network call is made.
- Any attempted channel failure (with config present): response `502` with `{ error: { code: 'DELIVERY_FAILED', message }, crmSent, visitorEmailSent, operatorEmailSent }`; body contains only flags, no PII, no secrets, no upstream error text.
- `/api/quiz-noencaja` is unchanged (operator email only, no Make, no visitor email) and still returns `200 { ok: true }`.

## Task 7 — Remove direct Meta CAPI from Vercel and update docs
Files `api/quiz-submit.ts`, `api/_lib/quiz/metaCapi.ts` (deleted), `.env.example`, `README.md`, tests.

- `api/quiz-submit.ts` no longer imports or calls any Meta CAPI code; `api/_lib/quiz/metaCapi.ts` is deleted.
- No file under `api/` contains `graph.facebook.com`, `META_CAPI_TOKEN`, or `META_PIXEL_ID` CAPI usage; a valid `/api/quiz-submit` request makes no network call to any Meta URL.
- `META_CAPI_TOKEN` removed from `.env.example` and `README.md`; `README.md` documents the new flow (Make is the CRM/Meta orchestrator; Resend sends the operator notice and the visitor diagnostic). `META_PIXEL_ID` stays documented as the browser pixel.
- Front-end Meta Pixel and events (`PageView`, `InitiateCheckout`, `VeCalendario`, `index.html` pixel/noscript) are untouched.

## Resolved decisions (human gate)

- Visitor email `reply_to`: confirmed `VITE_LEGAL_EMAIL` when set (it is `info@rexi-ai.com` in production and in `.env.example`) with fallback to the constant `info@rexi-ai.com`. It is never the visitor's own address. Ready for `/build`.

## Acceptance scenarios

## AC-033-01 — Make payload carries every required CRM field with safe defaults
## AC-033-02 — Make payload preserves raw email/phone and attribution for Make-side hashing
## AC-033-03 — Make delivery is a single POST with JSON content type, bounded timeout and no retry
## AC-033-04 — Unset or blank MAKE_QUIZ_WEBHOOK_URL skips the network call
## AC-033-05 — Make delivery failure is contained and never logs URL or lead data
## AC-033-06 — .env.example and README document the server-side Make variable
## AC-033-07 — Frontend payload includes the active locale
## AC-033-08 — Server parser accepts valid locale values
## AC-033-09 — Legacy payload without locale defaults to Spanish
## AC-033-10 — Visitor email targets the lead with company sender and company reply-to
## AC-033-11 — Qualified visitor email renders real personalized metrics in Spanish
## AC-033-12 — English lead receives English email content
## AC-033-13 — Non-qualified email is honest and non-commercial
## AC-033-14 — User-supplied values are escaped and the subject blocks header injection
## AC-033-15 — Missing optional values render readable fallbacks
## AC-033-16 — Visitor email excludes internal and tracking data
## AC-033-17 — Dark and gold editorial shell
## AC-033-18 — Header shows absolute public logo URL plus readable text brand
## AC-033-19 — Opening block uses eyebrow, serif headline with first name and estimate disclaimer
## AC-033-20 — Highlight box shows the cost label, euro figure and bold annual hours
## AC-033-21 — Summary rows show level, score and localized result indicators
## AC-033-22 — Footer explains the email and links rexi-ai.com and privacy policy
## AC-033-23 — Email compatibility, preheader, text version and determinism
## AC-033-24 — Operator notice payload is unchanged
## AC-033-25 — Visitor diagnostic is sent via Resend to the visitor
## AC-033-26 — Resend config resolves env fallbacks and keeps error logs bounded
## AC-033-27 — Valid submission attempts all three channels before responding
## AC-033-28 — Success response carries ok and the three channel flags
## AC-033-29 — Channels are independent in every failure direction
## AC-033-30 — Non-qualified lead triggers all three channels
## AC-033-31 — Missing MAKE_QUIZ_WEBHOOK_URL returns 503 and still sends emails
## AC-033-32 — Missing Resend config returns 503 and still forwards to Make
## AC-033-33 — Delivery failure response is bounded and carries no PII or secrets
## AC-033-34 — Method and payload errors make zero outbound calls
## AC-033-35 — Valid submission never calls Meta CAPI
## AC-033-36 — Meta CAPI module and references are deleted
## AC-033-37 — .env.example and README document the new flow
## AC-033-38 — Browser pixel and front-end Meta events are untouched

## Verification

# 25 — Verification: 033-make-crm-diagnostic-email

## Evidence: scenario traceability

command: .standards/scripts/check-scenario-traceability.sh --spec 033-make-crm-diagnostic-email
exit: 0
at: 2026-12-28T14:17:09Z

Scenario IDs found: 38 live, 547 archived

[0;32mPASS[0m AC-033-01 — traced to a test
[0;32mPASS[0m AC-033-02 — traced to a test
[0;32mPASS[0m AC-033-03 — traced to a test
[0;32mPASS[0m AC-033-04 — traced to a test
[0;32mPASS[0m AC-033-05 — traced to a test
[0;32mPASS[0m AC-033-06 — traced to a test
[0;32mPASS[0m AC-033-07 — traced to a test
[0;32mPASS[0m AC-033-08 — traced to a test
[0;32mPASS[0m AC-033-09 — traced to a test
[0;32mPASS[0m AC-033-10 — traced to a test
[0;32mPASS[0m AC-033-11 — traced to a test
[0;32mPASS[0m AC-033-12 — traced to a test
[0;32mPASS[0m AC-033-13 — traced to a test
[0;32mPASS[0m AC-033-14 — traced to a test
[0;32mPASS[0m AC-033-15 — traced to a test
[0;32mPASS[0m AC-033-16 — traced to a test
[0;32mPASS[0m AC-033-17 — traced to a test
[0;32mPASS[0m AC-033-18 — traced to a test
[0;32mPASS[0m AC-033-19 — traced to a test
[0;32mPASS[0m AC-033-20 — traced to a test
[0;32mPASS[0m AC-033-21 — traced to a test
[0;32mPASS[0m AC-033-22 — traced to a test
[0;32mPASS[0m AC-033-23 — traced to a test
[0;32mPASS[0m AC-033-24 — traced to a test
[0;32mPASS[0m AC-033-25 — traced to a test
[0;32mPASS[0m AC-033-26 — traced to a test
[0;32mPASS[0m AC-033-27 — traced to a test
[0;32mPASS[0m AC-033-28 — traced to a test
[0;32mPASS[0m AC-033-29 — traced to a test
[0;32mPASS[0m AC-033-30 — traced to a test
[0;32mPASS[0m AC-033-31 — traced to a test
[0;32mPASS[0m AC-033-32 — traced to a test
[0;32mPASS[0m AC-033-33 — traced to a test
[0;32mPASS[0m AC-033-34 — traced to a test
[0;32mPASS[0m AC-033-35 — traced to a test
[0;32mPASS[0m AC-033-36 — traced to a test
[0;32mPASS[0m AC-033-37 — traced to a test
[0;32mPASS[0m AC-033-38 — traced to a test


[0;32m✔ Scenario traceability check: every scenario traced, every reference resolves.[0m

## Evidence: full test suite

command: npm test
exit: 0
at: 2026-12-28T14:16:48Z
Test-run hash: d6f5b73a65731dfe3293eb6d704274285c4fc0818dcb723ee8f3ab59d6d25cc9

SUMMARY: mode=run exit=0 signal=1 log_lines=19 log=/tmp/opencode/pipeline/033-make-crm-diagnostic-email-builder-test.log
full log: §Raw log: full test suite

## Evidence: complexity gate

command: npm run lint
exit: 0
at: 2026-12-28T14:17:10Z


> rexiai-website@0.0.0 lint
> eslint .


/home/dbueno/projects/rexiAI/src/__tests__/AC-031-03-login-logout.test.ts
  3:1  warning  `../../api/admin` import should occur after import of `../../api/_lib/admin/logout`  import/order

/home/dbueno/projects/rexiAI/src/__tests__/AC-031-05-session-config.test.ts
  3:1  warning  `../../api/admin` import should occur after import of `../../api/_lib/admin/session`  import/order

/home/dbueno/projects/rexiAI/src/__tests__/AC-031-10-ad-metrics.test.ts
  8:1  warning  `../domain/adminSession` import should occur before import of `../domain/adNoteValidation`  import/order

/home/dbueno/projects/rexiAI/src/components/admin/AdNoteForm.tsx
  11:1  warning  `./adFieldConfigs` import should occur before import of `./AdFieldGroup`  import/order

/home/dbueno/projects/rexiAI/src/components/admin/adminApi.ts
  2:1  warning  `../../domain/adminWeek` type import should occur before type import of `../../domain/adTypes`  import/order

/home/dbueno/projects/rexiAI/src/pages/Login.tsx
  5:1  warning  `../components/admin/adminApi` import should occur before import of `../components/admin/AdminTabs`  import/order

/home/dbueno/projects/rexiAI/tests/e2e/landing.e2e.ts
   27:3  warning  Unexpected console statement  no-console
   32:5  warning  Unexpected console statement  no-console
  381:5  warning  Unexpected console statement  no-console
  398:3  warning  Unexpected console statement  no-console

✖ 10 problems (0 errors, 10 warnings)
  0 errors and 6 warnings potentially fixable with the `--fix` option.


## Evidence: design-principles gate

command: .standards/scripts/check-code-principles.sh -BaseRef fce680703ff80c276b58edc06d3a0891e4a926ca
exit: 0
at: 2026-12-28T14:17:15Z

Checking design principles in: . (tier: production)


--- DRY ---
[1;33mWARN[0m Possible duplication (2x identical 4-line block, first at ./api/_lib/quiz/visitorDiagnosticCopy.ts:116): }, /entorno_sin_especificar: { /heading: 'We need to know your technical environment to assess fit', /body: 'With fewer than 20 employees (<20 employees), a corporate DLP audit and automation deployment is usually oversized compared to basic tenant controls.',
[1;33mWARN[0m Possible duplication (2x identical 4-line block, first at ./api/_lib/quiz/visitorDiagnosticCopy.ts:66): }, /entorno_sin_especificar: { /heading: 'Necesitamos conocer tu entorno técnico para evaluar el encaje', /body: 'Con menos de 20 empleados (<20 empleados), una auditoría DLP corporativa y despliegue de automatización suele ser sobredimensionada frente a controles básicos de tenant.',
[1;33mWARN[0m Possible duplication (2x identical 4-line block, first at ./api/_lib/quiz/visitorDiagnosticCopy.ts:120): }, /default: { /heading: 'Your current DLP priority appears low for a full audit', /body: 'You selected another environment without specifying which platform or self-hosted servers you use, so we cannot yet estimate the technical feasibility of the DLP diagnostic.',

--- YAGNI ---

--- SOLID ---
[0;32mPASS[0m SOLID-SRP (css): no oversized files
[0;32mPASS[0m SOLID-OCP (node): no large type-dispatch chains
[0;32mPASS[0m SOLID-LSP (node): no heavy instanceof dispatch
[0;32mPASS[0m SOLID-ISP (node): no fat interfaces
[0;32mPASS[0m SOLID-DIP (java): no domain→infrastructure imports
[0;32mPASS[0m SOLID-DIP (go): no domain→infrastructure imports
[0;32mPASS[0m SOLID-DIP (node): no domain→infrastructure imports
[0;32mPASS[0m SOLID-DIP (python): no domain→infrastructure imports
[0;32mPASS[0m SOLID-DIP (rust): no domain→infrastructure imports

--- Component-per-file ---
[0;32mPASS[0m Component-per-file: no violations

--- Property tests ---
[0;32mPASS[0m Property tests (node): fast-check in use

--- Comments ---

--- Naming ---

--- Null discipline ---
[1;33mWARN[0m Null-discipline: return null (./api/_lib/quiz/resendEmail.ts:34)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/quiz/parseQuizSubmit.ts:69)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/quiz/parseQuizSubmit.ts:73)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/quiz/parseQuizSubmit.ts:95)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/quiz/parseQuizSubmit.ts:98)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/quiz/parseQuizSubmit.ts:122)
[1;33mWARN[0m Null-discipline: return null (./api/_lib/quiz/parseQuizSubmit.ts:125)

---------------------------------------------
[0;32m✔ Design-principles check: 0 FAIL(s), 10 WARN(s).[0m
  WARNs are review hints — verify each before merging.

## Evidence: scenario-to-behavior spot check

command: grep -rnE "AC-033-(0[1-9]|[1-3][0-9]|38)" src/__tests__/AC-033-*.test.ts src/__tests__/PROP-033-visitor-email.test.ts
exit: 0
at: 2026-12-28T14:17:23Z

src/__tests__/AC-033-01-make-webhook.test.ts:80:  it('AC-033-01: Make payload carries every required CRM field with safe defaults', () => {
src/__tests__/AC-033-01-make-webhook.test.ts:107:  it('AC-033-02: Make payload preserves raw email/phone and attribution for Make-side hashing', () => {
src/__tests__/AC-033-01-make-webhook.test.ts:156:  it('AC-033-03: Make delivery is a single POST with JSON content type, bounded timeout and no retry', async () => {
src/__tests__/AC-033-01-make-webhook.test.ts:173:  it('AC-033-04: unset or blank MAKE_QUIZ_WEBHOOK_URL skips the network call', async () => {
src/__tests__/AC-033-01-make-webhook.test.ts:192:  it('AC-033-05: Make delivery failure is contained and never logs URL or lead data', async () => {
src/__tests__/AC-033-01-make-webhook.test.ts:212:  it('AC-033-06: .env.example and README document the server-side Make variable', () => {
src/__tests__/AC-033-02-locale.test.ts:66:  it('AC-033-07: frontend payload includes the active locale', async () => {
src/__tests__/AC-033-02-locale.test.ts:111:  it('AC-033-08: server parser accepts valid locale values', () => {
src/__tests__/AC-033-02-locale.test.ts:119:  it('AC-033-09: legacy payload without locale defaults to Spanish', () => {
src/__tests__/AC-033-03-email-content.test.ts:56:  it('AC-033-10: visitor email targets the lead with company sender and company reply-to', async () => {
src/__tests__/AC-033-03-email-content.test.ts:82:  it('AC-033-11: qualified visitor email renders real personalized metrics in Spanish', () => {
src/__tests__/AC-033-03-email-content.test.ts:99:  it('AC-033-12: English lead receives English email content', () => {
src/__tests__/AC-033-03-email-content.test.ts:112:  it('AC-033-13: non-qualified email is honest and non-commercial', () => {
src/__tests__/AC-033-03-email-content.test.ts:127:  it('AC-033-14: user-supplied values are escaped and the subject blocks header injection', () => {
src/__tests__/AC-033-03-email-content.test.ts:138:  it('AC-033-15: missing optional values render readable fallbacks', () => {
src/__tests__/AC-033-03-email-content.test.ts:229:  it('AC-033-16: visitor email excludes internal and tracking data', () => {
src/__tests__/AC-033-04-email-design.test.ts:31:  it('AC-033-17: dark and gold editorial shell', () => {
src/__tests__/AC-033-04-email-design.test.ts:45:  it('AC-033-18: header shows absolute public logo URL plus readable text brand', () => {
src/__tests__/AC-033-04-email-design.test.ts:58:  it('AC-033-19: opening block uses eyebrow, serif headline with first name and estimate disclaimer', () => {
src/__tests__/AC-033-04-email-design.test.ts:68:  it('AC-033-20: highlight box shows the cost label, euro figure and bold annual hours', () => {
src/__tests__/AC-033-04-email-design.test.ts:78:  it('AC-033-21: summary rows show level, score and localized result indicators', () => {
src/__tests__/AC-033-04-email-design.test.ts:112:  it('AC-033-22: footer explains the email and links rexi-ai.com and privacy policy', () => {
src/__tests__/AC-033-04-email-design.test.ts:121:  it('AC-033-23: email compatibility, preheader, text version and determinism', () => {
src/__tests__/AC-033-05-resend-delivery.test.ts:38:  it('AC-033-24: operator notice payload is unchanged', async () => {
src/__tests__/AC-033-05-resend-delivery.test.ts:58:  it('AC-033-25: visitor diagnostic is sent via Resend to the visitor', async () => {
src/__tests__/AC-033-05-resend-delivery.test.ts:79:  it('AC-033-26: Resend config resolves env fallbacks and keeps error logs bounded', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:100:  it('AC-033-27: valid submission attempts all three channels before responding', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:115:  it('AC-033-28: success response carries ok and the three channel flags', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:130:  it('AC-033-29: channels are independent in every failure direction', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:161:  it('AC-033-30: non-qualified lead triggers all three channels', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:186:  it('AC-033-31: missing MAKE_QUIZ_WEBHOOK_URL returns 503 and still sends emails', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:204:  it('AC-033-32: missing Resend config returns 503 and still forwards to Make', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:235:  it('AC-033-33: delivery failure response is bounded and carries no PII or secrets', async () => {
src/__tests__/AC-033-06-orchestration.test.ts:263:  it('AC-033-34: method and payload errors make zero outbound calls', async () => {
src/__tests__/AC-033-07-remove-meta-capi.test.ts:74:  it('AC-033-35: valid submission never calls Meta CAPI', async () => {
src/__tests__/AC-033-07-remove-meta-capi.test.ts:94:  it('AC-033-36: Meta CAPI module and references are deleted', () => {
src/__tests__/AC-033-07-remove-meta-capi.test.ts:110:  it('AC-033-37: .env.example and README document the new flow', () => {
src/__tests__/AC-033-07-remove-meta-capi.test.ts:124:  it('AC-033-38: browser pixel and front-end Meta events are untouched', () => {

No unaccounted behavior found in the diff.

## Raw log: full test suite

command: npm test
exit: 0
at: 2026-12-28T14:16:48Z


> rexiai-website@0.0.0 test
> vitest run --exclude '.standards/**'


 RUN  v5.1.2 /home/dbueno/projects/rexiAI

warning: in the working copy of 'stryker.config.json', LF will be replaced by CRLF the next time Git touches it
pre-commit: no repo-local hook and no convention entrypoint found — skipping (nothing enforced here)

 Test Files  86 passed (86)
      Tests  459 passed (459)
   Start at  15:16:48
   Duration  17.46s (environment 62%, tests 22%, setup 8%, import 5%, transform 2%, worker 1%)

Environment  jsdom was created 86 times · 102.57s total, 62% of tracked time
             create it once per worker with pool: 'vmThreads' (keeps per-file isolation) or isolate: false (shares it across files)
             learn more: https://vitest.dev/guide/improving-performance#test-environments

## Quality gates

# Builder Report — 033-make-crm-diagnostic-email

## Summary

Implemented all 7 tasks of `033-make-crm-diagnostic-email` on branch `spec/033-make-crm-diagnostic-email`:

1. **Task 1 — Make webhook client and payload contract:** added `api/_lib/quiz/makeWebhook.ts` (`readMakeWebhookUrl`, `buildMakePayload`, `sendQuizLeadToMake`) with all 23 CRM/attribution keys always defined, raw email/phone preserved for Make-side hashing, single JSON `POST` with a 4s `AbortSignal.timeout`, no retry, silent failure containment, and no URL/lead logging. `.env.example` gained empty server-side `MAKE_QUIZ_WEBHOOK_URL=`; `README.md` documents its purpose.
2. **Task 2 — Locale in the quiz payload:** `QuizSubmitPayload.locale: 'es' | 'en'` added; `parseQuizSubmit` accepts only `es`/`en` and defaults to `es`; frontend `buildQuizWebhookPayload` emits the active locale threaded from `useI18n()` through `useQuizFlow` → `persistAndDispatchQuiz`.
3. **Task 3 — Visitor diagnostic email content:** added `api/_lib/quiz/visitorDiagnosticEmail.ts` plus pure copy/locale/model/text helpers. Both `encaja` branches, ES/EN localization, company `replyTo` (`VITE_LEGAL_EMAIL` or `info@rexi-ai.com`), `/result` naming parity, HTML escaping, plain-text raw values, CR/LF-safe subject, readable fallbacks, and exclusion of internal/tracking data. `RenderedEmail` gained optional `preheader`.
4. **Task 4 — Visitor diagnostic email layout/design:** table-based dark/gold editorial shell (`#080A0F` outer, `#121826` 640px card, `#C8A96A` gold, `#F5F1E8`/`#A7B0C3` text, single `#1B2333` highlight panel, rounded blocks), absolute logo URL with textual `RexiAI`, eyebrow/opening/disclaimer, highlight cost box with bold hours, 4-row summary, branch reading, footer links, hidden preheader, dark-mode hints, no script/external fonts/em-dashes, deterministic output, coherent text version.
5. **Task 5 — Resend delivery for both emails:** `api/_lib/quiz/resendEmail.ts` now reads `companyReplyTo`, exposes one generic `sendResendEmail(email, config, { to, fetchImpl })` used by both emails, keeps the operator payload unchanged, never uses the visitor address as visitor `reply_to`, catches transport failures, and keeps error logging bounded (`[quiz-email] Resend HTTP <status>: <≤300 chars>`) without secrets/PII.
6. **Task 6 — `/api/quiz-submit` channel orchestration:** method 405 → payload 400 (zero network) → attempt visitor email, operator email and Make independently → `200 { ok: true, crmSent, visitorEmailSent, operatorEmailSent }`, `503 MAKE_NOT_CONFIGURED`, `503 EMAIL_NOT_CONFIGURED`, or `502 DELIVERY_FAILED` with flags only. `/api/quiz-noencaja` remains operator-email-only.
7. **Task 7 — Remove direct Meta CAPI + docs:** deleted `api/_lib/quiz/metaCapi.ts`, removed all `api/` CAPI references/imports, updated `.env.example`/`README.md`; browser pixel/tracking code untouched (consent-gated loader, `InitiateCheckout`, `VeCalendario`, no `CompleteRegistration`).

## Complexity & Principles Summary

- All new modules stay within the 150-line / 15-method budget; the largest new files are `api/_lib/quiz/visitorDiagnosticCopy.ts` (135 lines) and `api/quiz-submit.ts` (111 lines). `principles-budget.sh --strict` exit 0 (no OVER file grown).
- ESLint `complexity` (max 6 per function): **0 errors**; all new helpers are small/pure; coverage tests were split to stay under the limit.
- `check-code-principles.sh -BaseRef <base>`: **0 FAIL(s), 10 WARN(s)** — WARNs are 3 cross-locale DRY false positives inside the mirrored visitor copy table and 7 `return null` parser/config warnings matching the existing codebase pattern (non-blocking review hints).
- Property tests (`PROP-033-visitor-email.test.ts`, fast-check): determinism, escaping of markup, no `undefined`/`NaN`/em-dash, control-char-free subject, Make payload keys/values invariant, `parseQuizSubmit` locale invariant.
- Mutation pre-check on the changed tracked surface (`run-mutation.sh --tier production --risk standard`, no `--evidence`): exit 0, covered score **93.8%** (killed 560, survived 37, timeout 0, no-coverage 6). Stage 5a appends the authoritative `## Mutation testing` block.

## Gate Results

| Gate ID | Script / Command | Exit | At (UTC) | Status |
|---|---|---|---|---|
| `traceability` | `.standards/scripts/check-scenario-traceability.sh --spec 033-make-crm-diagnostic-email` | `0` | `2026-12-28T14:09:30Z` | PASS — 38/38 AC-033 scenarios traced, references resolve |
| `complexity-and-principles` | `.standards/scripts/check-code-principles.sh -BaseRef fce680703ff80c276b58edc06d3a0891e4a926ca` | `0` | `2026-12-28T14:09:36Z` | PASS — 0 FAIL, 10 WARN |
| `secrets` | `.standards/scripts/check-no-hardcoded-secrets.sh` | `0` | `2026-12-28T14:09:46Z` | PASS |
| `principles-budget` | `.standards/scripts/principles-budget.sh --strict fce680703ff80c276b58edc06d3a0891e4a926ca` | `0` | `2026-12-28T14:09:43Z` | PASS |
| `lint` | `npm run lint` | `0` | `2026-12-28T14:14:47Z` | PASS — 0 errors, 10 pre-existing warnings |
| `format:check` | `npm run format:check` | `0` | `2026-12-28T14:14:19Z` | PASS — all matched files use Prettier style (Phase 2 fix) |
| `build` | `npm run build` | `0` | `2026-12-28T14:09:50Z` | PASS |
| `goal-contract` | `.standards/scripts/check-goal-contract.sh 033-make-crm-diagnostic-email` | `0` | `2026-12-28T14:10:22Z` | PASS — no `12-goal.md` present |
| `audit-trail` | `.standards/scripts/check-audit-trail.sh 033-make-crm-diagnostic-email` | `0` | `2026-12-28T14:14:56Z` | PASS — folder complete, 5 evidence blocks recorded |

## Final Test Status

```
command: npm test
exit: 0
at: 2026-12-28T14:14:22Z
Test Files  86 passed (86)
Tests       459 passed (459)
```

## Final Audit Resolution

- **Incomplete:** none.
- **Assumed without checking:** interpreted AC-033-38 as preserving the existing consent-gated browser pixel/events (per AC-030-01, `index.html` never loads Meta Pixel unconditionally); implemented Task 5's Resend sender default contract (`onboarding@resend.dev`) while honoring `RESEND_FROM`/`EMAIL_FROM`; non-qualified email shows the real `0 €` figure with the localized non-commercial reason; renamed the pre-existing stale `AC-030-26` test description to unblock the traceability gate.
- **Not exercised:** live Resend/Make HTTP calls, real email-client rendering, Vercel production deploy, browser E2E/Meta Pixel firing; covered with fetch doubles, deterministic HTML checks, and static/unit checks.

## Remediation Record

- Phase 1 (local gates / in-pass fixes): 5 local refinements, each within the max-3 budget:
  1. Split visitor copy/HTML helpers and collapsed design tokens to clear `Component-per-file` FAILs and keep every file under 150 lines (2 attempts on the split).
  2. Replaced control-character regex literals with a char-code helper to clear ESLint `no-control-regex`, and lowered the new orchestration test helper complexity below 6 (attempt 1).
  3. Avoided importing `src/i18n` from `api/` so the `tsconfig.node` build stayed green without modifying the large result-copy files (which would have exploded mutation scope) (attempt 1).
  4. Added coverage tests for pre-existing helpers in changed files to raise covered mutation score from 68.4% to 93.8% (attempt 1).
  5. Renamed pre-existing stale `AC-030-26` test description (absent from archived spec 030) to make the traceability gate pass (attempt 1).
- Phase 2 (CI): 1 attempt — CI check `Lint & Format` failed on `npm run format:check` (Prettier) with 11 files unformatted (`api/_lib/quiz/visitorDiagnosticCopy.ts`, `visitorDiagnosticHtml.ts`, `visitorDiagnosticLocale.ts`, `api/quiz-submit.ts`, `src/__tests__/AC-033-01-make-webhook.test.ts`, `AC-033-03-email-content.test.ts`, `AC-033-04-email-design.test.ts`, `AC-033-06-orchestration.test.ts`, `AC-033-07-remove-meta-capi.test.ts`, `quiz-stage-coverage.test.ts`, `quiz-ui-coverage.test.ts`). Ran `npx prettier --write` on exactly those files (formatting-only diff, no behavior change). Re-ran local suite: `npm run format:check` exit 0, `npm run lint` exit 0 (0 errors, 10 pre-existing warnings), `npm test` exit 0 (86 files / 459 tests), `npm run build` exit 0, `check-code-principles.sh -BaseRef fce6807…` exit 0 (0 FAIL, 10 WARN), `check-scenario-traceability.sh` exit 0, `principles-budget.sh --strict` exit 0, `check-no-hardcoded-secrets.sh` exit 0.
- Phase 3 (deploy): `none`

## Mutation testing

command: /home/dbueno/projects/rexiAI/.standards/scripts/run-mutation.sh --tier mvp --risk standard --evidence specs/033-make-crm-diagnostic-email/30-report.md
exit: 0
at: 2026-12-28T14:11:25Z
score_covered: n/a
score_including_no_coverage: n/a
threshold: 80
verdict: SKIP
reason: skipped (tier: mvp)

## 15-design.md

# Design Spec: 033-make-crm-diagnostic-email

## Design Read
Reading this as: a one-to-one transactional diagnostic report email for a Spanish SMB decision-maker, with a premium dark-and-gold editorial language (reference: automatizado.es report in Gmail), leaning toward a self-contained table-layout HTML email with system serif/sans stacks and a single restrained gold accent.

## Dial Values
- DESIGN_VARIANCE: 6 — editorial report structure inside a fixed 600-640px card; distinctive via typography and the highlight box, not via unconventional navigation or layout experiments.
- MOTION_INTENSITY: 1 — email clients do not run JavaScript and motion is unreliable in mail; the piece is static by construction.
- VISUAL_DENSITY: 3 — airy single-column report with generous vertical rhythm; one headline figure plus a compact metric summary.

## Design System / Foundation
No external CSS framework, no email framework, no external font or icon library. Pure deterministic HTML string helpers: one function per email section, composed by the email builder. Table-based layout, inline styles plus a progressive `<style>` block for mobile and dark-mode hints.

## Global Tokens
- Font: serif `Georgia, 'Times New Roman', serif` for headline and big figure; sans `-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif` for labels, rows, body and footer.
- Accent color: `#C8A96A` (warm gold) for eyebrows, labels, hairlines and key figure.
- Neutral base: near-black outer `#080A0F`, card `#121826`, highlight panel `#1B2333`, primary text `#F5F1E8`, muted text `#A7B0C3`, subtle border `rgba(200,169,106,0.35)`.
- Corner-radius system: soft 14px on the card and highlight panel; 8px on inner blocks.
- Theme: dark, locked for the whole email.
- Icon library: none — only the existing RexiAI logo image (`https://www.rexi-ai.com/logo.png`, `alt="RexiAI"`).

## Design Laws

| Task | Law | Applies to | Concrete consequence | How a reviewer checks it |
|---|---|---|---|---|
| 4 | Miller's Law | diagnostic summary | Metrics grouped into at most two chunks: the highlighted cost box and a single summary block of at most 4 label/value rows | Count label/value rows in rendered HTML (≤ 4) and confirm one highlight panel |
| 4 | Jakob's Law | labels and metrics | Label wording and metric names mirror the existing `/result` page (`RESULT_QUALIFIED_COPY`) in each locale | Compare rendered labels against `RESULT_QUALIFIED_COPY[locale]` strings |
| 4 | Tesler's Law | calculation | The server shows one computed cost figure and concise reading; no formula or working is exposed to the visitor | Inspect text: no "× 48 semanas × 50 €/h" working or input values in visitor copy |
| 4 | Gestalt (Proximity, Common Region) | section grouping | One container per section with 32px vertical gap between sections and 8px between a label and its value; the highlight box is its own panel | Inspect spacing tokens/values in rendered HTML and confirm the highlight panel background differs from the card |
| 4 | Von Restorff | cost highlight | Only the cost box uses the lighter panel and the largest type size; gold is not used for multiple competing filled elements | Inspect HTML: exactly one panel background `#1B2333` and one large figure |
| 4 | Serial Position | email order | Brand header first, eyebrow + headline + disclaimer next, cost box before the summary block, purpose footer last | Read section order in rendered HTML |
| 4 | Peak-End | closing | Footer explains why the email arrived and links RexiAI + privacy policy; no generic system footer | Inspect final block text and hrefs |
| 3 | Aesthetic-Usability | copy honesty | The non-qualified branch must not sacrifice clarity for style: exact localized non-commercial reading, no invented figures | Inspect `encaja: false` output for honest branch reading and zero invented amounts |

**Deliberate violations** (reason + compensating control):
- Density below the baseline 4 — transactional report benefits from air; control: all required metrics still present in one viewport-friendly summary block.

**Judged inapplicable for this spec** (so omissions are visible):
- Fitts's Law — static email with no primary interactive control (only plain footer text links); touch-target sizing is owned by the mail client.
- Hick's Law — the report offers no choice set or navigation.
- Doherty Threshold — no runtime interaction or feedback loop in email.
- Parkinson's Law / Flow / Zeigarnik / Goal-Gradient — no multi-step flow inside the email.
- Motion / reduced-motion — no motion is possible or used (MOTION_INTENSITY 1).

## Per-Task Directives

### Task 3: Visitor diagnostic email content (both branches, ES/EN, escaping, redaction)
- Layout: content model only — ordered section records (preheader, header, opening, highlight, summary, reading, footer) consumed by Task 4.
- Components: pure copy helpers per locale; reuse `RESULT_QUALIFIED_COPY` metric labels, `formatEuroAmount`, and localized fit-level labels; reuse `RESULT_NOT_QUALIFIED_COPY` reason headings/body for the `encaja: false` branch.
- Typography: no styling decided here; produce plain strings and label/value pairs only.
- Motion: static.
- A11y: plain-language labels, localized; alt text for the logo supplied as a content field; all dynamic strings passed through `escapeHtml` for HTML and kept raw for the text version.
- Anti-patterns to avoid: raw `disqualify_reason`, internal tags, UTM/tracking fields, em-dashes (`—`), invented euro figures, booking CTA on the non-qualified branch.
- Watch items (Coder must check): empty name → `Hola` / `Hello` fallback; subject stripped of CR/LF; no `undefined`/`NaN`/`null` ever reaching output.

### Task 4: Visitor diagnostic email HTML/text layout and visual design
- Layout: single-column editorial report card — outer near-black table, centered card `max-width: 640px`, full-width on mobile via progressive `<style>` media query; sections: header brand row, opening block, highlight panel, summary rows, optional reading paragraph, footer.
- Components: pure section helper functions (e.g. header, opening, highlight box, summary, footer) composed in order; logo `<img>` absolute public URL with `alt`; hidden preheader `<div>`; complete `text` version alongside `html`.
- Typography: serif headline + large figure (Georgia stack), sans for labels/rows/footer; eyebrow gold uppercase with letter-spacing; primary `#F5F1E8`, secondary `#A7B0C3`; gold `#C8A96A` labels/rules only.
- Motion: none (static HTML).
- A11y: WCAG AA contrast for text on `#121826` (off-white and gold labels both above 4.5:1); semantic headings mirrored in text version; `role="presentation"` on layout tables; mobile fluid width; `color-scheme`/`supported-color-schemes` meta for Gmail dark mode; readable with images blocked because brand name is text.
- Anti-patterns to avoid: white card, pure `#000000` background, neon/outer glow, multiple accent colors, external fonts or font `<link>`, `<script>`, relative/local image paths, em-dashes in copy, generic "este es un email automático del sistema" footer.
- Watch items (Coder must check): deterministic output (no timestamps/random ids in HTML), no em-dash anywhere in copy, no `<script>`, one highlight panel only, summary block ≤ 4 rows, logo URL absolute, preheader hidden but present, dark-mode colors are inline (not only in media query).

## Out-of-scope tasks
- Task 1 (Make webhook client) — backend only, no visual surface.
- Task 2 (locale in payload) — backend/frontend data plumbing, no visual surface.
- Task 5 (Resend delivery) — backend only.
- Task 6 (`/api/quiz-submit` orchestration) — backend only.
- Task 7 (remove Meta CAPI + docs) — backend/docs only.

## 32-final-audit.md

# 32 — Final audit: 033-make-crm-diagnostic-email

## Incomplete

None.

## Assumed without checking

- AC-033-38 wording says the Meta Pixel init/`PageView` and noscript image "remain" in `index.html`. In this repo the browser pixel is consent-gated and lives in `src/domain/metaPixelLoader.ts` (`fbq('init', ...)`, `fbq('track', 'PageView')`), while `AC-030-01` pins `index.html` to never load Meta Pixel unconditionally. Assumed the scenario means "do not regress the browser pixel and front-end Meta events": the loader, `InitiateCheckout`, `VeCalendario`, the `index.html` noscript block and the absence of `CompleteRegistration` in browser code were verified and left untouched.
- Task 3 names a default sender `RexiAI <info@rexi-ai.com>` while Task 5 names `RESEND_FROM || EMAIL_FROM || onboarding@resend.dev`. Implemented the Task 5 configuration contract (existing `readResendConfig` default `onboarding@resend.dev`), using `RESEND_FROM`/`EMAIL_FROM` when set as the scenarios require.
- Non-qualified visitor email renders the same summary shell with the real `0 €` cost and localized non-commercial reason heading/body; no booking CTA or invented figure was added.
- AC-033-37 requires the README to describe the new flow; wording "Make receives quiz leads and is the CRM/Meta orchestrator" plus "Resend sends the operator quiz notice and the visitor diagnostic email" satisfies it.
- A pre-existing stale test ID `AC-030-26` in `src/__tests__/AC-030-05-routing-ctas.test.ts` (absent from the archived spec 030) made the traceability gate fail against the base commit. The test description was renamed to drop the nonexistent scenario ID; no behavior changed. Recorded as an out-of-scope fix needed to unblock the traceability gate.

## Not exercised

- Live Resend or Make HTTP endpoints and a Vercel production deploy were not called; delivery paths are covered with fetch doubles.
- Real email-client rendering (Gmail dark mode, Outlook table quirks) was not visually inspected; compatibility is asserted through deterministic HTML string checks.
- Browser E2E and real Meta Pixel network firing were not run; the pixel/events were verified statically and via existing unit coverage (`AC-030-01`).

## 40-deploy.md

# Deploy evidence

Deploy URL: https://rexi-d22obu3qp-danielbueno76-4270s-projects.vercel.app
Build status: pass
Health check: pass (HTTP 200)
E2E: pass
Verdict: PASS
Checked at: 2026-12-28T14:28:30Z


## Addendum v2 — contrato explícito e idempotencia (28/12/2026)

Motivo: el router compartido de Make infería la marca por la forma del payload (`email` plano frente a `lead.email`). La evolución elimina ese acoplamiento y prepara efectos deduplicables:

- El payload server-side a Make incluye ahora `schema_version: 1`, `event_type: "quiz.completed"`, `brand: "rexiai"` y `event_id` determinista con prefijo `rzq_` (SHA-256 de los campos normalizados, 128 bits). Los campos de negocio existentes no cambian.
- Make enruta exclusivamente por `brand`; ya no inspecciona la forma del payload.
- El `event_id` se propaga como clave de idempotencia a Meta (`event_id` por tipo de evento) y se persiste en `Quiz Event ID` del contacto y `Source Event ID` de la oportunidad.
- Verificación: `npm test` → 86 archivos, 460 tests passed. El test AC-033-01 cubre la envelope; AC-033-02b comprueba determinismo y sensibilidad ante cambios de score.
- El despliegue de esta evolución y la verificación E2E se registran en `embudo2-analisis/Estado-Embudo-II.md`.
