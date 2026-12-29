# AC-035: Prueba local de las cuatro ramas y lista de traspaso

## AC-035-42 — El README explica el recorrido local
Given `README.md`
Then documenta `npm run dev` con las URLs `http://localhost:5173/quiz`, `/resultado` y `/gracias`
And indica que en local el webhook y el píxel están simulados
And pide comprobar las páginas a 375×548 y a 1280 px

## AC-035-43 — Las cuatro ramas quedan registradas con sus eventos y su payload
Given `30-report.md`
Then contiene una sección `## Walkthrough: cuatro ramas`
And para la rama encaja lista `InitiateCheckout`, `QuizPregunta1` a `QuizPregunta5`, `QuizFormularioVisto`, `QuizFormularioEnviado`, `VeAgenda` y `VeCalendario`, y si se reserva, `AgendaReservada` y `VeGracias`
And para la rama encaja sin fecha lista `ResultadoSinFecha` en lugar de `VeCalendario`
And para la rama no encaja lista `VeAgenda` y `ResultadoNoEncaja`
And para la rama del filtro B2B lista `QuizDescartado` y ningún evento posterior al formulario
And incluye el JSON exacto de `window.__payload` de las ramas que envían
And compara claves del payload antiguo y del nuevo: conservadas, vaciadas y nuevas

## AC-035-44 — La comprobación de medidas queda registrada
Given `30-report.md`
Then registra, para las cuatro ramas, la comprobación a 375×548 de que la pregunta y todas sus opciones caben sin desplazamiento vertical y sin ilustración
And registra la comprobación a 1280 px con la ilustración visible

## AC-035-45 — La lista de traspaso separa Cal.com, Make y la publicación
Given `docs/migracion-quiz/02-cal-com-y-make.md`
Then enumera los cambios de Cal.com: duración igual a `PERSONA.duracion`, campos obligatorios solo nombre y email, sin «requiere confirmación», redirección a `https://www.rexi-ai.com/gracias`, webhook de reserva creada a `/api/cal-webhook` con `CAL_WEBHOOK_SECRET`
And dice explícitamente que este repositorio ya no llama a Make, que el outbox manda `CompleteRegistration`, `Lead` y `Schedule`, y qué revisar si queda algún escenario de Make
And deja constancia de que no se publica ni se fusiona nada hasta que la persona propietaria lo autorice
