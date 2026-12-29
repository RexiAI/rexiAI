# Inventario del embudo actual (rama base)

Contrato vigente del embudo React antes de la migración a la plantilla IA Founders
Accelerator. Cada afirmación apunta a una referencia `ruta:línea` existente en la
rama base (`7fdcc40`).

## Preguntas y paso `rol`

- Las cinco preguntas del quiz son `entorno`, `ia_confidencial`, `normativa_brechas`,
  `horas_manuales` y `empleados`
  (`src/domain/quizQuestionsDataA.ts:5`, `src/domain/quizQuestionsDataA.ts:39`,
  `src/domain/quizQuestionsDataB.ts:5`, `src/domain/quizQuestionsDataB.ts:37`,
  `src/domain/quizQuestionsDataB.ts:75`).
- `entorno` tiene 4 opciones: `m365`, `google`, `mixto` y `otro` (esta última con
  `requiresText: true`), y peso `0.2`
  (`src/domain/quizQuestionsDataA.ts:9`, `src/domain/quizQuestionsDataA.ts:12`,
  `src/domain/quizQuestionsDataA.ts:18`, `src/domain/quizQuestionsDataA.ts:24`,
  `src/domain/quizQuestionsDataA.ts:30`).
- `ia_confidencial` tiene 4 opciones (`sin_controles`, `uso_informal`,
  `politica_papel`, `controlado`) y peso `0.25`
  (`src/domain/quizQuestionsDataA.ts:44`, `src/domain/quizQuestionsDataA.ts:47`,
  `src/domain/quizQuestionsDataA.ts:53`, `src/domain/quizQuestionsDataA.ts:59`,
  `src/domain/quizQuestionsDataA.ts:65`).
- `normativa_brechas` tiene 4 opciones (`exigencia_normativa`,
  `contratos_sensibles`, `preventivo`, `ninguna`) y peso `0.2`
  (`src/domain/quizQuestionsDataB.ts:8`, `src/domain/quizQuestionsDataB.ts:11`,
  `src/domain/quizQuestionsDataB.ts:17`, `src/domain/quizQuestionsDataB.ts:23`,
  `src/domain/quizQuestionsDataB.ts:29`).
- `horas_manuales` tiene 4 bandas con `horasSemana` 12, 7,5, 3,5 y 1
  (`mas_10h`, `entre_5_10h`, `entre_2_5h`, `menos_2h`) y peso `0.15`
  (`src/domain/quizQuestionsDataB.ts:42`, `src/domain/quizQuestionsDataB.ts:45`,
  `src/domain/quizQuestionsDataB.ts:49`, `src/domain/quizQuestionsDataB.ts:56`,
  `src/domain/quizQuestionsDataB.ts:63`, `src/domain/quizQuestionsDataB.ts:70`).
- `empleados` tiene 4 opciones (`mas_150`, `50_150`, `20_50`, `menos_20`) y peso
  `0.1`; `menos_20` está marcada `disqualify: true` y descalifica el resultado
  (`src/domain/quizQuestionsDataB.ts:78`, `src/domain/quizQuestionsDataB.ts:81`,
  `src/domain/quizQuestionsDataB.ts:87`, `src/domain/quizQuestionsDataB.ts:93`,
  `src/domain/quizQuestionsDataB.ts:99`, `src/domain/quizQuestionsDataB.ts:103`).
- `rol` no es una pregunta del quiz: es un `select` del paso de contacto con 4
  opciones (`yo`, `compartido`, `influyo`, `solo_informo`)
  (`src/domain/quizQuestionsDataB.ts:109`, `src/domain/quizQuestionsDataB.ts:111`,
  `src/domain/quizQuestionsDataB.ts:117`, `src/domain/quizQuestionsDataB.ts:123`,
  `src/domain/quizQuestionsDataB.ts:129`,
  `src/components/quiz/QuizRolField.tsx:25`).

## Formulario de contacto

- Campos del formulario: `nombre`, `email`, `empresa` (opcional), `telefono`
  (prefijo `PHONE_PREFIXES` + número) y `rol` obligatorio
  (`src/domain/quizValidation.ts:4`, `src/domain/quizValidation.ts:5`,
  `src/domain/quizValidation.ts:6`, `src/domain/quizValidation.ts:7`,
  `src/domain/quizValidation.ts:8`, `src/domain/quizValidation.ts:9`,
  `src/domain/quizValidation.ts:19`, `src/pages/quizSubmission.ts:29`,
  `src/pages/quizSubmission.ts:33`, `src/pages/quizSubmission.ts:35`).
- El teléfono solo es obligatorio cuando `evaluateQuiz(...).encaja` es verdadero;
  en caso contrario se muestra como opcional
  (`src/pages/quizSubmission.ts:47`, `src/pages/quizSubmission.ts:52`,
  `src/domain/quizValidation.ts:56`, `src/components/quiz/QuizPhoneField.tsx:99`).
- El teléfono se normaliza con `formatInternationalPhone`
  (`src/domain/quizValidation.ts:93`, `src/pages/quizSubmission.ts:74`).

## Píxel de Meta y consentimiento

- Píxel `997407506556234`
  (`src/domain/quizMetaEvents.ts:1`, `src/domain/quizMetaEvents.ts:56`,
  `src/domain/quizMetaEvents.ts:63`).
- Los eventos de página actuales son `PageView`, `InitiateCheckout` y
  `VeCalendario` (`src/domain/metaPixelLoader.ts:79`,
  `src/domain/quizMetaEvents.ts:60`, `src/domain/quizMetaEvents.ts:67`).
- La carga del píxel depende del consentimiento `rexi_cookie_consent`
  (`src/domain/cookieConsent.ts:3`, `src/domain/cookieConsent.ts:44`,
  `src/domain/metaPixelLoader.ts:65`, `src/domain/metaPixelLoader.ts:66`).
- Ninguna página dispara hoy `CompleteRegistration`, `Lead` ni `Schedule`
  (`src/__tests__/AC-030-01-tracking.test.ts:115`).

## Webhooks, cabecera de idempotencia y payloads

- Quiz → `VITE_QUIZ_WEBHOOK_URL` o `/api/quiz-submit`
  (`src/pages/quizSubmission.ts:38`, `src/pages/quizSubmission.ts:44`,
  `api/quiz-submit.ts:24`).
- No encaja → `VITE_QUIZ_NOENCAJA_WEBHOOK_URL` o `/api/quiz-noencaja`
  (`src/pages/Resultado.tsx:42`, `src/pages/Resultado.tsx:47`,
  `api/quiz-noencaja.ts:24`).
- Ambos webhooks exigen la cabecera `Idempotency-Key` (UUID v4) y responden
  `202 { event_id }`
  (`src/domain/webhookRequest.ts:23`, `api/_lib/delivery/quizHttp.ts:39`).
- Payload del quiz (`buildQuizWebhookPayload`): `answers`, `entorno_otro`,
  `score`, `nivel`, `encaja`, `horas_anuales`, `dias_laborables_anuales`,
  `coste_oportunidad`, `disqualify_reason`, `nombre`, `empresa`, `email`,
  `telefono`, `rol`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`,
  `utm_term`, `fbclid`, `landing_url`, `query_params`, `fbp`, `fbc`,
  `event_source_url`, `tags`, `locale`
  (`src/domain/quizWebhook.ts:60`, `src/domain/quizWebhook.ts:64`,
  `src/domain/quizWebhook.ts:65`, `src/domain/quizWebhook.ts:66`,
  `src/domain/quizWebhook.ts:67`, `src/domain/quizWebhook.ts:68`,
  `src/domain/quizWebhook.ts:69`, `src/domain/quizWebhook.ts:70`,
  `src/domain/quizWebhook.ts:71`, `src/domain/quizWebhook.ts:72`,
  `src/domain/quizWebhook.ts:73`, `src/domain/quizWebhook.ts:74`,
  `src/domain/quizWebhook.ts:75`, `src/domain/quizWebhook.ts:76`,
  `src/domain/quizWebhook.ts:77`, `src/domain/quizWebhook.ts:78`,
  `src/domain/quizWebhook.ts:79`, `src/domain/quizWebhook.ts:80`).
- `answers` contiene las claves `entorno`, `ia_confidencial`,
  `normativa_brechas`, `horas_manuales`, `empleados`
  (`src/domain/quizScoring.ts:51`, `src/domain/quizScoring.ts:64`,
  `src/domain/quizTypes.ts:5`).
- Payload no-encaja (`buildNoEncajaWebhookPayload`): `nombre`, `email`,
  `mensaje`, `disqualify_reason`, `score`, `entorno_otro`, `answers`,
  `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`,
  `fbclid`, `landing_url`, `query_params`, `fbp`, `fbc`, `event_source_url`
  (`src/domain/quizWebhook.ts:84`, `src/domain/quizWebhook.ts:86`,
  `src/domain/quizWebhook.ts:87`, `src/domain/quizWebhook.ts:88`,
  `src/domain/quizWebhook.ts:89`, `src/domain/quizWebhook.ts:90`,
  `src/domain/quizWebhook.ts:91`, `src/domain/quizWebhook.ts:92`,
  `src/domain/quizWebhook.ts:93`).
- El servidor acepta los campos con `parseQuizSubmit` y `parseNoEncajaSubmit`
  (`api/_lib/quiz/parseQuizSubmit.ts:93`, `api/_lib/quiz/parseQuizSubmit.ts:120`).

## Calendario (Cal.com)

- Enlace `https://cal.com/daniel-bueno-pacheco/30min` con override
  `VITE_CALENDAR_EMBED_URL`
  (`src/components/quiz/ResultadoQualified.tsx:10`, `src/pages/Resultado.tsx:33`).
- La URL se precarga con `name`, `email` y `attendeePhoneNumber`
  (`src/domain/quizCalendarUrl.ts:15`, `src/domain/quizCalendarUrl.ts:22`,
  `src/domain/quizCalendarUrl.ts:23`, `src/domain/quizCalendarUrl.ts:25`).

## Puntuación y constantes

- Corte de encaje `40`, semanas al año `48`, horas por jornada `8`, tarifa `50`,
  topes de bandera roja `38` (una) y `20` (dos o más)
  (`src/domain/quizScoring.ts:22`, `src/domain/quizScoring.ts:23`,
  `src/domain/quizScoring.ts:24`, `src/domain/quizScoring.ts:25`,
  `src/domain/quizScoring.ts:26`, `src/domain/quizScoring.ts:27`).
- `encaja` es verdadero con puntuación `>= 40` y sin descalificador
  (`src/domain/quizScoring.ts:47`, `src/domain/quizScoring.ts:48`).
- `horasAnuales = horasSemana × 48`, `diasLaborablesAnuales = horasAnuales / 8` y
  `costeOportunidad = horasAnuales × 50`
  (`src/domain/quizScoring.ts:66`, `src/domain/quizScoring.ts:73`,
  `src/domain/quizScoring.ts:74`).

## Almacenamiento

- Resultado del quiz en `diag_result`
  (`src/domain/quizStorage.ts:11`, `src/domain/quizStorage.ts:79`).
- Atribución en `diag_attrib`
  (`src/domain/quizAttributionStore.ts:1`, `src/domain/quizTracking.ts:74`).
- Consentimiento en `rexi_cookie_consent`
  (`src/domain/cookieConsent.ts:3`, `src/domain/cookieConsent.ts:66`).
