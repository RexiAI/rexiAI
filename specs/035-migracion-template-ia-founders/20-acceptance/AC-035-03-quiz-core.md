# AC-035: Preguntas, puntuación y payload del quiz

## AC-035-11 — Las cinco preguntas y el filtro B2B
Given `QUIZ_QUESTIONS` de `src/funnel/quizQuestions.ts`
Then hay exactamente cinco preguntas en orden `sector`, `volumen`, `tiempo`, `equipo`, `urgencia`
And la última opción de la pregunta 1 es `sin-empresa` con `salida: true`, `score: 0` y bandera `red`
And cada pregunta tiene entre 4 y 5 opciones con clave, texto y `score` de 0 a 100
And `PESOS` suma 100 con `equipo` 30, `volumen` 25, `tiempo` 25, `sector` 10 y `urgencia` 10

## AC-035-12 — Puntuación y métricas
Given las respuestas `sector: servicios`, `volumen: 75-150`, `tiempo: 10-15`, `equipo: 50_150` y `urgencia: 3-meses`
When se llama a `calcular(answers)`
Then `score` es 94
And `horasAnio` es 1056
And `diasLaborables` es 132
And `coste` es 52800
And `encaja` es `true`, `conFecha` es `true` y `prioridad` es `alta`
And `nivel` es `critico`

## AC-035-13 — Frontera del corte de 40
Given `isQualified(40)` y `isQualified(39)`
Then devuelven `true` y `false`
And las respuestas `sector: otra`, `volumen: 30-75`, `tiempo: menos-5`, `equipo: menos_20` y `urgencia: mirando`
When se llama a `calcular(answers)`
Then `score` es 40, `encaja` es `true`, `nivel` es `medio`, `conFecha` es `false` y `prioridad` es `normal`

## AC-035-14 — Topes por banderas rojas y suelo de coste
Given `applyScoreCaps(95, 0)`, `applyScoreCaps(95, 1)` y `applyScoreCaps(95, 2)`
Then devuelven 95, 38 y 20 respectivamente
And unas respuestas con media 64 y coste anual 2400 dan `score` 38 y `encaja` `false`
And unas respuestas con media 40 y coste anual 6000 no reciben tope y dan `score` 40 y `encaja` `true`

## AC-035-15 — El payload del quiz mantiene los nombres actuales
Given unas respuestas completas y un contacto válido
When se llama a `buildQuizPayload(...)`
Then `nombre`, `empresa`, `email`, `telefono`, `score`, `nivel`, `encaja`, `horas_anuales`, `dias_laborables_anuales` y `coste_oportunidad` llevan los valores calculados
And `answers.entorno`, `answers.ia_confidencial`, `answers.normativa_brechas`, `answers.horas_manuales`, `answers.empleados`, `rol`, `entorno_otro` y `disqualify_reason` son `''`
And `answers.sector`, `answers.volumen`, `answers.tiempo`, `answers.equipo` y `answers.urgencia` llevan la clave de la opción elegida
And `con_fecha` es booleano y `prioridad` es `'alta'` o `'normal'`
And contiene `tags`, `locale: 'es'`, `utm_source`, `utm_medium`, `utm_campaign`, `utm_content`, `utm_term`, `fbclid`, `landing_url`, `query_params`, `fbp`, `fbc` y `event_source_url`
And no contiene `name`, `phone`, `company`, `sector`, `frecuencia`, `minutos_tarea`, `tamano`, `urgencia`, `coste_anual`, `coste_hora`, `descartado` ni `source`

## AC-035-16 — El payload y el no-encaja pasan la validación del servidor
Given el payload de `buildQuizPayload(...)`
When se llama a `parseQuizSubmit(payload)`
Then devuelve un resultado no nulo con el mismo `nombre`, `email`, `score`, `encaja` y `answers`
And `buildNoEncajaPayload({... mensaje: 'Quiero revisar mi caso'})` pasa `parseNoEncajaSubmit` y conserva `nombre`, `email`, `mensaje`, `utm_source`, `utm_campaign` y `event_source_url`
And con `mensaje` vacío `parseNoEncajaSubmit` devuelve `null`
And las etiquetas incluyen `encaja` o `no_encaja`, `nivel_<nivel>`, `sector-<clave>`, `urgencia-<clave>`, `sin-fecha` cuando no hay fecha, `prioridad-alta` cuando aplica y el origen (`paid-meta` u `origen-<fuente>`)
And ninguna etiqueta empieza por `entorno_` ni por `empleados_`
