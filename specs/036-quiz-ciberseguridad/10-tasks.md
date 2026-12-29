# 036 — Quiz de ciberseguridad para RexiAI: tasks

Source: `specs/036-quiz-ciberseguridad/00-informal.md`.
Branch: `spec/036-quiz-ciberseguridad`. Base: `main` after PR #171.
Goal: keep the new static funnel and its reliable delivery pipeline, and replace the Cuadra/IA Founders quiz content, scoring, result copy and emails with RexiAI's cybersecurity/DLP focus.

## Fixed scoring contract

| # | id | Pregunta | Opciones (key · score · flag) | Peso |
|---|---|---|---|---:|
| 1 | `entorno` | ¿Qué entorno de trabajo usa principalmente tu empresa? | `m365` 100 verde · `mixto` 95 verde · `google` 60 naranja · `otro` 0 rojo y salida | 20 |
| 2 | `ia_confidencial` | ¿Cómo controláis hoy los datos confidenciales frente a IA pública, enlaces compartidos o WhatsApp? | `sin_controles` 100 verde · `uso_informal` 90 verde · `politica_papel` 75 verde · `controlado` 20 naranja | 30 |
| 3 | `normativa_brechas` | ¿Qué os lleva a revisar ahora la seguridad de los datos y el uso de IA? | `exigencia_normativa` 100 verde · `contratos_sensibles` 90 verde · `preventivo` 55 naranja · `ninguna` 15 naranja | 20 |
| 4 | `empleados` | ¿Cuántas personas trabajan actualmente en tu empresa? | `mas_150` 95 verde · `50_150` 100 verde · `20_50` 85 verde · `menos_20` 0 rojo | 20 |
| 5 | `urgencia` | ¿En qué horizonte queréis tener esto diagnosticado y bajo control? | `cuanto-antes` 100 verde · `3-meses` 80 verde · `este-ano` 45 naranja · `mirando` 10 naranja | 10 |

Labels for option 3: `exigencia_normativa` = «Presión normativa o de clientes (ISO 27001, NIS2, ENS, RGPD, auditorías o cuestionarios)»; `contratos_sensibles` = «Desplegar Copilot/automatización con IA o proteger contratos y salidas de empleados clave»; `preventivo` = «Prevención interna: ordenarlo antes de un incidente, sin fecha límite externa»; `ninguna` = «No es una prioridad real ahora mismo».

Scoring: weighted mean rounded; `CORTE_ENCAJA = 40`; one red flag caps at 38, two or more at 20; two or more orange flags cap at 38; `encaja = score >= 40`; `nivel`: ≥80 `critico`, ≥60 `alto`, ≥40 `medio`, else `no_encaja`; `conFecha` is the option's `conFecha`; `prioridad = alta` only when `encaja && conFecha && entorno in (m365, mixto) && score >= 80`; `hasDisqualifier = redFlags > 0`; `disqualifyReason` is `entorno_no_soportado` for `otro`, `menos_20_empleados` for `menos_20`, otherwise `''`. `otro` is an immediate exit in Q1 and must not send a webhook.

## Task 1 — Core, scoring and filters

Scope: `src/funnel/quizQuestions.ts`, `src/funnel/quizScoring.ts`, `src/funnel/quizFlow.ts`, `src/funnel/config.ts`.

Acceptance:

- Exactly the five questions above, in that order, with the table's options, weights, scores, flags and `salida` on `entorno=otro`. No `sector`, `volumen`, `tiempo`, `equipo` or `semanal/minute` fields remain in the active funnel.
- Google Workspace is not a red flag and can qualify with a strong rest of answers; `otro` is red and exits immediately; `menos_20` is red and caps below 40; two or more orange flags cap at 38.
- `calcular` is pure and returns `score`, `encaja`, `nivel`, `conFecha`, `prioridad`, `redFlags`, `orangeFlags`, `hasDisqualifier`, `disqualifyReason`. No hours, cost or working-days fields remain in `FunnelScore`.
- `config.ts` removes the unused hourly-cost constants (`TARIFA_HORA`, `SEMANAS_ANIO`, `HORAS_JORNADA`, `COSTE_MINIMO`) while keeping cut, cap and timing constants.

Scenarios: AC-036-01, AC-036-02.

## Task 2 — Payload, tags, stored result and server compatibility

Scope: `src/funnel/quizPayload.ts`, `src/funnel/payloadFields.ts`, `src/funnel/quizPageSubmit.ts`, `src/funnel/storage.ts`.

Acceptance:

- `answers` carries the five active keys (`entorno`, `ia_confidencial`, `normativa_brechas`, `empleados`, `urgencia`) with option keys; obsolete template keys (`sector`, `volumen`, `tiempo`, `equipo`, `horas_manuales`) are absent.
- `buildQuizPayload` keeps existing contact and attribution field names, sends `score`, `nivel`, `encaja`, `con_fecha`, `prioridad`, `disqualify_reason`, `rol: ''`, `entorno_otro: ''` and `locale: 'es'`; it no longer sends `horas_anuales`, `dias_laborables_anuales` or `coste_oportunidad`.
- `parseQuizSubmit` still accepts the body; absent numeric legacy fields default safely; Airtable continues to receive contact and opportunity, with opportunity value 0 because no monetary saving is invented.
- Tags: `encaja|no_encaja`, `nivel_<nivel>`, `entorno-<key>`, `exposicion-<key>`, `catalizador-<key>`, `equipo-<key>`, `urgencia-<key>`, `sin-fecha` when applicable, `prioridad-alta` when applicable, `paid-meta|origen-<...>`.
- Stored result keeps name/email/phone/company/score/encaja/conFecha/flags/attribution/answers/nivel/prioridad and adds `disqualifyReason`; it no longer stores cost/hours/working-days.
- No user-facing or persisted message presents a monetary saving that the system cannot calculate.

Scenarios: AC-036-03.

## Task 3 — Funnel copy and result

Scope: `quiz.html`, `resultado.html`, `src/funnel/resultadoCopy.ts`, `src/funnel/resultadoPageView.ts`, `src/funnel/resultadoPage.ts`, `src/funnel/resultadoNoEncaja.ts`, `src/funnel/quizPageView.ts` only if necessary.

Acceptance:

- `/quiz` hero/eyebrow/subtitle speak of exposición de datos e IA, Microsoft 365 y Google Workspace; no promise of euros, hours or “cifra en pantalla”. Exit screen explains that the diagnostic is for Microsoft 365/Google Workspace. Form and prep copy do not mention cost/hours; no role field.
- `/resultado` qualified screen shows the exposure score/level instead of hours/cost; no `costeTotal`/`horasAnio` or euro amount. The no-encaja screen uses neutral cybersecurity copy and keeps its follow-up form.
- `VeCalendario` (when `conFecha`) carries no monetary `value`/`currency`; `VeAgenda`, `ResultadoSinFecha`, plan B, Cal.com prefill and booking → `/gracias` remain unchanged.
- Cal.com, thanks page, consent/pixel and the delivery protocol are untouched.

Scenarios: AC-036-04.

## Task 4 — Emails and operator context

Scope: `api/_lib/quiz/quizEmailBody.ts`, `api/_lib/quiz/visitorDiagnosticEmail.ts`, `visitorDiagnosticCopy.ts`, `visitorDiagnosticModel.ts`, `visitorDiagnosticLocale.ts`, `visitorDiagnosticHtml.ts`, `visitorDiagnosticHtmlTopParts.ts`, `visitorDiagnosticHtmlSummaryParts.ts`, `visitorDiagnosticText.ts`.

Acceptance:

- Visitor email no longer shows cost, hours or working days; it shows exposure score/risk level and the reading, and uses Google Workspace-compatible copy for qualified leads.
- Qualification wording: high = señales claras de exposición; medium = diagnóstico preventivo; critical = exposición crítica. No “margen claro de automatización” as the main high-level message if it displaces security.
- `menos_20_empleados` reason still works; `entorno_no_soportado` has its own copy (ES/EN); `entorno_sin_especificar` can stay for old payload compatibility.
- Operator email lists the new answer labels and no role line or impact-hours/cost line; UTM, tags, score and contact fields remain.
- Emails remain plain text + HTML with current tokens/design; no changes to Resend delivery or consent.

Scenarios: AC-036-05.

## Task 5 — Tests, build and verification

Scope: affected tests in `src/__tests__/`, new AC-036 tests, `specs/036-quiz-ciberseguridad/25-verification.md`, `30-report.md`, `32-final-audit.md`, `40-deploy.md` if a preview is verified.

Acceptance:

- Update affected spec-035 tests to the new contract and add regression tests for Google allowed, `otro` exit, `<20`, 2+ orange cap, payload shape, result copy and emails. Every AC-036 scenario has at least one test with that ID.
- `npm test`, `npm run lint`, `npm run format:check`, `npm run build` pass locally.
- Preview E2E at 375×548 and 1280 px: Q1→Q5 → form → 4.5 s preparing → result with visible/interactive calendar; qualified M365 and Google paths work; `otro` exits; no role field; no cost/hours copy.
- With preview secrets, one real synthetic lead and a signed Cal.com booking verify: worker jobs, Airtable contact/opportunity, Stage `Agendado`, and no Meta `Lead` for disqualified leads. Test records are cleaned after evidence.
- Publish branch and draft PR only after gates; do not merge (autopilot never-list).

Scenarios: AC-036-06.
