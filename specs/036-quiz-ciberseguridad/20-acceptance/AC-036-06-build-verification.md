# AC-036-06 — Build, pruebas y contrato de entrega

## AC-036-06

Given la rama `spec/036-quiz-ciberseguridad`
When se ejecutan las pruebas y el build
Then `npm test`, `npm run lint`, `npm run format:check` y `npm run build` terminan correctamente;
And el build emite `dist/index.html`, `dist/quiz.html`, `dist/resultado.html` y `dist/gracias.html`;
And el contrato de Cal.com/Airtable/Meta/outbox no cambia y la reserva sigue pudiendo llevar la oportunidad a `Agendado`;
And la verificación de preview a 375×548 y 1280 px y la prueba real con worker se registran en `25-verification.md` y `30-report.md`.
