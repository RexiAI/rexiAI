# AC-035: Página `gracias.html`

## AC-035-33 — Solo pide contestar al WhatsApp
Given `gracias.html` cargado
Then se ve el texto que pide responder al WhatsApp para asegurar la llamada
And no hay reproductor de vídeo, ni formulario, ni campo de entrada

## AC-035-34 — Saludo con el nombre del quiz
Given `diag_result` con `name: 'Marta Ruiz'`
Then el título es «Gracias por agendar, Marta»
And sin `diag_result` o sin `name`, el título es «Gracias por agendar»

## AC-035-35 — La cita reservada se muestra solo si es futura
Given `diag_cita` con `inicio` en el futuro
Then se ve la fecha formateada en `es-ES` con día de la semana, día, mes, hora y minutos
And con `inicio` ausente, inválido o pasado el bloque no se muestra

## AC-035-36 — Evento y píxel
Given una visita a `/gracias`
Then el píxel registra `VeGracias` una sola vez
And sin consentimiento no se carga el píxel y no hay peticiones a Meta
And la página no hace ninguna petición `fetch`
