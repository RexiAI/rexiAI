# RexiAI: devolver el quiz al enfoque de ciberseguridad

La migración al template IA Founders dejó en RexiAI el cuestionario de Cuadra: pregunta por volumen de tareas repetitivas, tiempo por tarea y número de empleados, y promete calcular horas y coste anual. Ese enfoque sirve para la automatización de facturación de Cuadra, pero no para una auditoría DLP y de seguridad en Microsoft 365. Ya no se pregunta si usan Microsoft 365 ni cómo controlan fugas de datos, IA pública, permisos o presión normativa.

El cuestionario anterior de RexiAI sigue archivado en `anteriores/` y en `src/domain/quiz*`; no está en uso. Hay que recuperar su núcleo de ciberseguridad sobre la arquitectura nueva, sin volver a la UI React antigua.

Decisiones aprobadas por el propietario (2026-12-29):

- Mantener la arquitectura nueva del embudo: quiz estático, webhook, cola outbox, emails, Airtable, Meta CAPI, Cal.com y etapa `Agendado`. No cambiar el esquema de Airtable ni el pipeline de entrega en esta fase.
- Sustituir las cinco preguntas por: entorno, exposición de datos/IA, catalizador normativo, tamaño de empresa y urgencia.
- El foco comercial es Microsoft 365, pero Google Workspace no se rechaza: se permite con menor prioridad. Los entornos distintos de Microsoft 365/Google Workspace sí quedan fuera.
- Dejar el campo de rol fuera del formulario, igual que Cuadra y automatizado.es. Sin sexta pantalla y sin campo nuevo en el formulario.
- El resultado, el hero, los emails y los tags deben hablar de exposición y riesgo, no de horas ahorradas, coste anual ni “auditoría automática”.
- Google Workspace puede cualificar si el resto de respuestas son fuertes; los entornos no soportados y las empresas de menos de 20 empleados no generan oportunidad. `Lead` solo se envía a cualificados; `CompleteRegistration` se mantiene para todos; `Schedule` sigue dependiendo de la reserva de Cal.com.
- Sin columnas nuevas de Airtable en esta primera iteración: contacto, oportunidad y reserva siguen usando los campos actuales. El valor de oportunidad puede quedar a 0 hasta definir un proxy comercial.

Alcance: `src/funnel/quizQuestions.ts`, `quizScoring.ts`, `quizFlow.ts`, `quizPayload.ts`, `payloadFields.ts`, `quizPageSubmit.ts`, `storage.ts`, `resultadoCopy.ts`, `resultadoPageView.ts`, `resultadoPage.ts`, `config.ts`, `quiz.html`, `resultado.html`, `gracias.html` si procede, y las plantillas de email de `api/_lib/quiz/`. Tests afectados de spec 035 y de emails, más la aceptación nueva de spec 036.

Verificación: `npm test`, `npm run lint`, `npm run format:check`, `npm run build`; revisión a 375×548 y 1280 px; lead real en preview con Airtable/email/Meta; reserva firmada de Cal.com y oportunidad en `Agendado`. Publicar en rama `spec/036-quiz-ciberseguridad` y PR en borrador; no fusionar sin autorización.
