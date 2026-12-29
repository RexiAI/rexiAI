# AC-035: Página `resultado.html`

## AC-035-25 — Sin resultado no hay agenda
Given una visita a `/resultado` sin `diag_result` o con `diag_result` sin `email`
Then la página redirige a `/quiz` y no muestra la agenda ni dispara eventos

## AC-035-26 — Encaja: solo agenda, con la cifra y la persona
Given un `diag_result` con `encaja: true`, `conFecha: true`, `horasAnio: 1056`, `costeTotal: 52800` y `name: 'Marta Ruiz'`
Then se ve el saludo con «Marta»
And se ve la cifra de horas y euros
And la tarjeta de persona muestra «Daniel Bueno», «Fundador e Ingeniero de Software · RexiAI», «30 min» y «Videollamada»
And sin foto se muestran las iniciales «DB»
And no hay vídeo, ni informe largo, ni tabla de precios

## AC-035-27 — El calendario va precargado con los datos del quiz
Given el mismo `diag_result`
When se monta el embed de Cal.com
Then el enlace usado es el de `CALENDAR_EMBED_URL` (`daniel-bueno-pacheco/30min`)
And la configuración incluye `name`, `email` y `attendeePhoneNumber` con los datos del quiz

## AC-035-28 — Eventos de la rama encaja
Given un resultado que encaja con fecha
Then el píxel registra `VeAgenda` y `VeCalendario` con `content_name: 'Diagnostico'`, `value` igual al coste y `currency: 'EUR'`
And si `conFecha` es falso registra `VeAgenda` y `ResultadoSinFecha`, y no `VeCalendario`
And ninguno se repite

## AC-035-29 — Plan B si el calendario no carga
Given el embed que no responde
When pasan 12000 ms sin `linkReady` o llega `linkFailed`
Then aparece un aviso con un botón que abre `https://cal.com/daniel-bueno-pacheco/30min` con nombre, email y teléfono precargados
And se registra `AgendaPlanB` una sola vez

## AC-035-30 — Reserva hecha: `diag_cita` y salto a `/gracias`
Given el calendario cargado
When llega `bookingSuccessfulV2` con `startTime`
Then se guarda `diag_cita` con `inicio` igual a ese `startTime`
And se registra `AgendaReservada` una vez
And la página navega a `/gracias` unos 600 ms después

## AC-035-31 — No encaja: pantalla sin agenda y formulario al webhook actual
Given un `diag_result` con `encaja: false`
Then se ve la pantalla de «no compensa» sin Calendario embebido
And el píxel registra `VeAgenda` y `ResultadoNoEncaja` y no `VeCalendario`
And el botón envía a `/api/quiz-noencaja` el cuerpo de `buildNoEncajaPayload` con `Idempotency-Key`
And con el texto vacío el botón no envía nada
And tras la respuesta correcta se muestra la confirmación y un segundo clic no reenvía

## AC-035-32 — En localhost el no-encaja no sale a la red
Given `location.hostname === 'localhost'` y un resultado que no encaja
When se pulsa el botón con un texto
Then no hay ninguna petición `fetch`
And `window.__payload` contiene el cuerpo no-encaja y la consola lo imprime
