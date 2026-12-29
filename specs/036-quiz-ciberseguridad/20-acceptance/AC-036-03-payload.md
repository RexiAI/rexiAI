# AC-036-03 — Payload, tags y compatibilidad

## AC-036-03

Given un resultado del quiz de ciberseguridad
When se construye y valida el payload del quiz
Then `answers` contiene las cinco claves activas con sus option keys y no contiene `sector`, `volumen`, `tiempo`, `equipo` ni `horas_manuales`;
And el payload conserva nombre, empresa, email, teléfono, atribución, `score`, `nivel`, `encaja`, `con_fecha`, `prioridad`, `disqualify_reason`, `rol: ''`, `entorno_otro: ''` y `locale: 'es'`;
And no contiene `horas_anuales`, `dias_laborables_anuales` ni `coste_oportunidad`;
And `parseQuizSubmit` lo acepta con puntuación y respuestas correctas;
And los tags incluyen entorno, exposición, catalizador, equipo, urgencia, nivel, encaja/no_encaja, `paid-meta` u origen, y `prioridad-alta` o `sin-fecha` cuando corresponden.
