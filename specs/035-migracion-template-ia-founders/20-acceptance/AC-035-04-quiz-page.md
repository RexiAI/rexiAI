# AC-035: Página `quiz.html`

## AC-035-17 — Título, cabecera y una pregunta por pantalla
Given `quiz.html` cargado con consentimiento aceptado
Then el `h1` empieza por «Descubre» y coincide con el texto actual de `QUIZ_COPY.es`
And se ve la pregunta 1 de 5 con su barra de progreso y sus 4 o 5 opciones
And el botón de pregunta anterior no está visible en la pregunta 1 y sí desde la 2
And responder avanza a la siguiente pregunta y una pulsación doble no salta ninguna

## AC-035-18 — Filtro B2B: la salida no deja datos
Given la pregunta 1 en pantalla
When se elige la última opción (`sin-empresa`)
Then se muestra la pantalla de salida y el formulario queda oculto
And no se guarda `diag_result` y no se envía ningún webhook
And el píxel registra `QuizDescartado` una vez
And pulsar «volver» regresa a la pregunta 1 con la respuesta borrada y sin un segundo `QuizDescartado`

## AC-035-19 — Formulario de una pantalla con tres campos obligatorios
Given las cinco preguntas respondidas
When se muestra el formulario
Then hay campos para nombre, email, WhatsApp y empresa (opcional) y ninguno para `rol`
And enviar con nombre vacío, email inválido o teléfono con menos de 6 dígitos muestra el error del campo y no envía nada
And un teléfono válido con prefijo `+34` produce `telefono` con el formato de `formatInternationalPhone`
And el píxel registra `QuizFormularioVisto` al aparecer el formulario

## AC-035-20 — Envío único al webhook actual con Idempotency-Key
Given un formulario válido
When se envía
Then se hace un único `POST` a la URL del webhook del quiz con `Content-Type: application/json` y una cabecera `Idempotency-Key` UUID v4
And el cuerpo es el de `buildQuizPayload` con los datos del formulario
And un segundo clic no produce un segundo `POST`
And se guarda `diag_result` con `name`, `email`, `phone`, `company`, `score`, `encaja`, `conFecha`, `costeTotal`, `horasAnio`, `redFlags`, `orangeFlags`, `fbp`, `fbc`, `fbclid` y `answers`

## AC-035-21 — Un webhook caído no bloquea la agenda
Given un envío cuyo `POST` falla con error de red
When termina la espera
Then la página navega igualmente a `/resultado`
And el fallo no se muestra al visitante

## AC-035-22 — «Preparando tu informe» dura 4,5 segundos
Given un envío válido
When se muestra la pantalla de preparación
Then se ven los tres pasos y el título «Preparando tu informe»
And la navegación a `/resultado` ocurre a los 4500 ms (`ESPERA_INFORME_MS`) y no antes

## AC-035-23 — Eventos del quiz
Given el recorrido completo hasta el envío
Then el píxel registra `InitiateCheckout` en la primera respuesta
And registra `QuizPregunta1` a `QuizPregunta5` al responder cada pregunta
And registra `QuizFormularioVisto` al ver el formulario y `QuizFormularioEnviado` al enviar
And ningún evento se repite en la misma visita

## AC-035-24 — En localhost no sale nada a la red
Given `location.hostname === 'localhost'`
When se completa el quiz y se envía
Then no hay ninguna petición `fetch` al webhook ni a Meta
And `window.__payload` contiene el mismo objeto que se enviaría en producción
And la consola imprime ese JSON
