# 036 — Design read: contenido y presentación

## Superficie

- `/quiz`: hero, preguntas, filtro de salida, formulario, preparación.
- `/resultado`: figura de score/nivel, agenda Cal.com, rama no-encaja.
- Emails: visitante (ES/EN) y operador.
- No cambia Airtable, Cal.com, Meta CAPI, consentimiento ni la cola outbox.

## Dirección de copy

- De “cuánto dinero perdéis / horas / coste anual” a “nivel de exposición de datos e IA”.
- M365 es el foco; Google Workspace aparece explícitamente como entorno permitido. El CTA no debe prometer una auditoría exclusiva de M365.
- El resultado cualificado muestra un número (`score/100`) y un nivel de exposición. No muestra euros, horas ni días laborables.
- El no-encaja habla de encaje del diagnóstico, no de “auditoría automática”.
- La pantalla de salida de Q1 explica que el diagnóstico es para Microsoft 365/Google Workspace y no continúa con otros entornos.

## Copy aprobado de referencia

- Eyebrow: «DIAGNÓSTICO GRATUITO DE EXPOSICIÓN DE DATOS E IA».
- H1: «Descubre qué exposición tienen tus datos» + «en Microsoft 365 o Google Workspace».
- Subtítulo: «5 preguntas · 1 minuto · te mostramos tu índice de exposición y los siguientes pasos».
- Preparación: «Analizamos tus respuestas» / «Calculamos tu nivel de exposición» / «Preparamos tu agenda».
- Resultado cualificado: «Índice de exposición: {score}/100 · {nivel}».
- No-encaja: «Tu situación actual no encaja en este diagnóstico automático» y texto neutro de revisión manual.

## Accesibilidad y responsive

Se conservan los estilos, tokens y layout actuales. Las opciones nuevas son más largas en Q2/Q3; deben leerse sin desbordamiento horizontal a 375×548 y sin romper la tarjeta a 1280 px. No se añaden fuentes ni scripts externos.

## Airtable y CRM

Sin cambios de esquema. La oportunidad seguirá pasando de `Evaluation` a `Agendado` con la reserva. `Opportunity Value` queda a 0 con los leads nuevos porque no se calcula ahorro; si en el futuro se define un proxy comercial, se añadirá en otra spec.
