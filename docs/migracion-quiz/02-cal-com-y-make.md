# Traspaso: Cal.com y Make

Lista en imperativo de lo que la persona propietaria debe tocar para cerrar la
migración del embudo. No se publica ni se fusiona nada hasta que la persona
propietaria lo autorice.

## Cal.com

- Configura la duración del evento igual a `PERSONA.duracion` (`30 min`).
- Deja como campos obligatorios solo nombre y email.
- Desactiva «requires confirmation» en el evento.
- Configura la redirección posterior a la reserva a `https://www.rexi-ai.com/thank-you`.
- Configura el webhook de reserva creada apuntando a `/api/cal-webhook` con el secreto
  `CAL_WEBHOOK_SECRET`.
- Comprueba que el enlace del evento sigue siendo
  `https://cal.com/daniel-bueno-pacheco/30min` (o ajusta `VITE_CALENDAR_EMBED_URL`).

## Make

- **No cambies nada en Make para el flujo del quiz**: este repositorio ya no llama a
  Make. Desde la spec 034, `/api/quiz-submit` encola en el outbox y el worker envía
  `CompleteRegistration`, `Lead` y `Schedule` a través de la Conversions API de Meta.
- Revisa si queda algún escenario antiguo de Make todavía activo que lea los datos
  del quiz; si existe, desactívalo para evitar envíos duplicados o con el payload
  antiguo.
- Si algún escenario de Make sigue recibiendo datos, comprueba su origen y su
  programación antes de apagarlo, y confirma que el outbox del repositorio es el
  único emisor de `CompleteRegistration`, `Lead` y `Schedule`.

## Publicación

- No publiques ni fusiones el PR hasta que la persona propietaria lo autorice; el PR
  permanece en borrador.
