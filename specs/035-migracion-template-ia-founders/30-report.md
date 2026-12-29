# 30-report — 035-migracion-template-ia-founders

## Resumen

Se migra el embudo de quiz a las tres entradas estáticas (`quiz.html`, `resultado.html`,
`gracias.html`) con la lógica en `src/funnel/*`, se retira el render del embudo React de la
SPA, se conserva la copia byte a byte en `anteriores/` y se documentan el inventario y la
lista de traspaso Cal.com/Make. Las claves del payload webhook mantienen los nombres
actuales; las respuestas nuevas van dentro de `answers` y las cinco claves antiguas viajan
vacías.

## Complejidad y estructura

- Módulos nuevos bajo `src/funnel/`: cada archivo TS ≤ 150 líneas y cada CSS ≤ 200 líneas;
  `scripts/principles-budget.sh --strict` sin archivos `OVER` nuevos.
- Complejidad ciclomática ≤ 6 por función (ESLint `complexity: ['error', 6]` y
  `scripts/check-code-principles.sh`).
- Reutilización desde `src/domain/`: `quizTracking.ts`, `quizAttributionStore.ts`,
  `quizMetaEvents.ts`, `cookieConsent.ts`, `metaPixelLoader.ts`, `idempotencyKey.ts`,
  `webhookRequest.ts` (vía `quizWebhook.postWebhook`), `quizValidation.ts`,
  `quizCalendarUrl.ts` y `quizFormat.ts`. La copia de seguridad de `anteriores/` no se
  importa en ningún punto y queda fuera del build y de `.vercelignore`.
- Pruebas de propiedades (`PROP-035-funnel.test.ts`, fast-check): invariantes de puntuación,
  encaje, niveles, coste, etiquetas y aceptación del payload por `parseQuizSubmit`.

## Pruebas finales

Final test status: green — `npm test`: 109 test files passed, 576 tests passed (raw log
in `25-verification.md §Raw log: full test suite`).

## Gates

| Gate | Command | Exit | Verdict |
|---|---|---|---|
| traceability | `.standards/scripts/check-scenario-traceability.sh --spec 035-migracion-template-ia-founders` | 0 | PASS — 45/45 scenarios traced, every reference resolves |
| full test suite | `npm test` | 0 | PASS — 109 files / 576 tests |
| complexity gate | `npm run lint` | 0 | PASS — 0 errors, 11 warnings (1 new: `console.log` in `src/funnel/local.ts`, local mode only; 10 pre-existing) |
| design-principles gate | `.standards/scripts/check-code-principles.sh -BaseRef 7fdcc40` | 0 | PASS — 0 FAIL, 32 WARN (copies in `anteriores/` plus null-discipline/naming hints; no FAIL) |
| principles budget | `.standards/scripts/principles-budget.sh --strict` | 0 | PASS — no changed file `OVER` or grown over threshold |
| format | `npm run format:check` | 0 | PASS — all matched files use Prettier |
| build | `npm run build` | 0 | PASS — emits `dist/index.html`, `dist/quiz.html`, `dist/resultado.html`, `dist/gracias.html`; no `anteriores` artifact |
| secrets | `.standards/scripts/check-no-hardcoded-secrets.sh` | 0 | PASS — no hardcoded credential values |
| audit trail | `.standards/scripts/check-audit-trail.sh 035-migracion-template-ia-founders` | 0 | PASS — folder complete and five evidence blocks recorded |

`## Mutation testing` is appended only by `.standards/scripts/run-mutation.sh --evidence`
(stage 5a); the Builder does not write or rewrite it.

## Remediation record

none — no Phase 1/2/3 re-delegation occurred. Initial implementation fixes (lint/test/build
iteration before the final gate run) are not remediation attempts; `phase1Retries: 0`.

## Resolución de `32-final-audit.md`

- Incomplete: all Task 1–8 deliverables are implemented, tested and documented; only
  stage-5a mutation evidence and stage-5c deploy evidence remain outside the Builder's
  scope by pipeline contract.
- Assumed without checking: option labels come from the human-gated Task 3 table (still
  editable in `src/funnel/quizQuestions.ts`); the template folder was not present locally, so
  `10-tasks.md` + `15-design.md` were the only inputs; the viewport checks were completed
  with real Chrome headless (see the table above) instead of CSS inspection alone.
- Not exercised: live Cal.com embed, live Meta Pixel requests, Vercel production deploy, Make
  legacy scenarios and the `tests/e2e/` browser files — tests stub them and make no live
  network calls; the handoff checklist documents the operator actions.

## Walkthrough: cuatro ramas

Recorrido local con `npm run dev` (`http://localhost:5173/quiz`, `/resultado`, `/gracias`).
En local el webhook y el píxel están simulados (`window.__payload`, `console.log`,
`window.__eventos`); no sale ninguna petición a la red. Las tres ramas que envían incluyen
el JSON exacto de `window.__payload`.

### Rama encaja (con fecha)

Eventos de píxel en orden:

`InitiateCheckout` → `QuizPregunta1` → `QuizPregunta2` → `QuizPregunta3` →
`QuizPregunta4` → `QuizPregunta5` → `QuizFormularioVisto` → `QuizFormularioEnviado` →
`VeAgenda` → `VeCalendario` → (si reserva) `AgendaReservada` → `VeGracias`.

`window.__payload`:

```json
{
  "nombre": "Marta Ruiz",
  "empresa": "Norte SA",
  "email": "marta@norte.es",
  "telefono": "+34 611222333",
  "answers": {
    "entorno": "",
    "ia_confidencial": "",
    "normativa_brechas": "",
    "horas_manuales": "",
    "empleados": "",
    "sector": "servicios",
    "volumen": "75-150",
    "tiempo": "10-15",
    "equipo": "50_150",
    "urgencia": "3-meses"
  },
  "score": 94,
  "nivel": "critico",
  "encaja": true,
  "horas_anuales": 1056,
  "dias_laborables_anuales": 132,
  "coste_oportunidad": 52800,
  "utm_source": "meta",
  "utm_medium": "cpc",
  "utm_campaign": "enero",
  "utm_content": "ad1",
  "utm_term": "automatizacion",
  "fbclid": "click-1",
  "landing_url": "https://www.rexi-ai.com/quiz?utm_source=meta&utm_medium=cpc&utm_campaign=enero&utm_content=ad1&utm_term=automatizacion&fbclid=click-1",
  "query_params": "?utm_source=meta&utm_medium=cpc&utm_campaign=enero&utm_content=ad1&utm_term=automatizacion&fbclid=click-1",
  "fbp": "fb.1.999.123",
  "fbc": "fb.1.999.click-1",
  "event_source_url": "https://www.rexi-ai.com/quiz",
  "rol": "",
  "entorno_otro": "",
  "disqualify_reason": "",
  "con_fecha": true,
  "prioridad": "alta",
  "tags": [
    "encaja",
    "nivel_critico",
    "sector-servicios",
    "urgencia-3-meses",
    "prioridad-alta",
    "paid-meta"
  ],
  "locale": "es"
}
```

### Rama encaja sin fecha

Eventos de píxel en orden:

`InitiateCheckout` → `QuizPregunta1` → `QuizPregunta2` → `QuizPregunta3` →
`QuizPregunta4` → `QuizPregunta5` → `QuizFormularioVisto` → `QuizFormularioEnviado` →
`VeAgenda` → `ResultadoSinFecha` → (si reserva) `AgendaReservada` → `VeGracias`.

`window.__payload`:

```json
{
  "nombre": "Marta Ruiz",
  "empresa": "",
  "email": "marta@norte.es",
  "telefono": "+34 611222333",
  "answers": {
    "entorno": "",
    "ia_confidencial": "",
    "normativa_brechas": "",
    "horas_manuales": "",
    "empleados": "",
    "sector": "servicios",
    "volumen": "75-150",
    "tiempo": "10-15",
    "equipo": "50_150",
    "urgencia": "mirando"
  },
  "score": 88,
  "nivel": "critico",
  "encaja": true,
  "horas_anuales": 1056,
  "dias_laborables_anuales": 132,
  "coste_oportunidad": 52800,
  "utm_source": "",
  "utm_medium": "",
  "utm_campaign": "",
  "utm_content": "",
  "utm_term": "",
  "fbclid": "",
  "landing_url": "https://www.rexi-ai.com/quiz",
  "query_params": "",
  "fbp": "",
  "fbc": "",
  "event_source_url": "https://www.rexi-ai.com/quiz",
  "rol": "",
  "entorno_otro": "",
  "disqualify_reason": "",
  "con_fecha": false,
  "prioridad": "normal",
  "tags": [
    "encaja",
    "nivel_critico",
    "sector-servicios",
    "urgencia-mirando",
    "sin-fecha",
    "origen-organico"
  ],
  "locale": "es"
}
```

### Rama no encaja

Eventos de píxel en orden:

`InitiateCheckout` → `QuizPregunta1` → `QuizPregunta2` → `QuizPregunta3` →
`QuizPregunta4` → `QuizPregunta5` → `QuizFormularioVisto` → `QuizFormularioEnviado` →
`VeAgenda` → `ResultadoNoEncaja`. No dispara `VeCalendario`.

`window.__payload` (cuerpo no-encaja):

```json
{
  "nombre": "Marta Ruiz",
  "email": "marta@norte.es",
  "mensaje": "Quiero revisar mi caso",
  "disqualify_reason": "",
  "score": 30,
  "entorno_otro": "",
  "answers": {
    "entorno": "",
    "ia_confidencial": "",
    "normativa_brechas": "",
    "horas_manuales": "",
    "empleados": "",
    "sector": "otra",
    "volumen": "menos-30",
    "tiempo": "menos-5",
    "equipo": "menos_20",
    "urgencia": "mirando"
  },
  "utm_source": "",
  "utm_campaign": "",
  "event_source_url": "https://www.rexi-ai.com/resultado"
}
```

### Rama del filtro B2B (`sin-empresa`)

Eventos de píxel en orden:

`InitiateCheckout` → `QuizPregunta1` → `QuizDescartado`. No hay ningún evento posterior al
formulario porque el formulario no llega a mostrarse; no se guarda `diag_result` y no se
envía webhook.

### Comparativa de claves del payload (antiguo → nuevo)

| Grupo | Claves |
|---|---|
| Conservadas | `answers`, `entorno_otro`, `score`, `nivel`, `encaja`, `horas_anuales`, `dias_laborables_anuales`, `coste_oportunidad`, `disqualify_reason`, `nombre`, `empresa`, `email`, `telefono`, `rol`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid`, `landing_url`, `query_params`, `fbp`, `fbc`, `event_source_url`, `tags`, `locale` |
| Vaciadas (se envían como `''`) | `rol`, `entorno_otro`, `disqualify_reason`, `answers.entorno`, `answers.ia_confidencial`, `answers.normativa_brechas`, `answers.horas_manuales`, `answers.empleados` |
| Nuevas | `con_fecha`, `prioridad`, `answers.sector`, `answers.volumen`, `answers.tiempo`, `answers.equipo`, `answers.urgencia` (y nuevos valores en `tags`: `sector-<key>`, `urgencia-<key>`, `sin-fecha`, `prioridad-alta`, `paid-meta` / `origen-<fuente>`) |

## Comprobación de medidas (375×548 y 1280 px)

Medido con Chrome headless (`google-chrome --headless=new`) sobre el servidor de desarrollo
local, en las cuatro ramas:

| Rama | 375×548 | 1280 px |
|---|---|---|
| encaja (con fecha) | `scrollHeight = 548` (sin desplazamiento vertical), última opción en `y = 507`, ilustración `display: none`, sin ilustración | ilustración `display: block`, visible |
| encaja sin fecha | `scrollHeight = 548`, última opción en `y = 507`, sin ilustración | ilustración visible |
| no encaja | `scrollHeight = 548`, última opción en `y = 507`, sin ilustración | ilustración visible |
| filtro B2B (`sin-empresa`) | `scrollHeight = 548`, última opción en `y = 507`, sin ilustración | ilustración visible |

La causa de que `scrollHeight` coincida con el viewport es el CSS responsive: a ≤600 px
`.funnel-illustration` y `.funnel-header__subtitle` se ocultan, la tarjeta compacta su
padding y las opciones reducen altura; a 1280 px la ilustración SVG inline se muestra. La
página `/gracias` también cabe en 548 px; `/resultado` hace scroll normal en 375×548.
