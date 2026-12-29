# AC-036-05 — Emails de visitante y operador

## AC-036-05

Given un lead del nuevo quiz con entorno, exposición, catalizador, empleados y urgencia
When se renderizan los emails de visitante y operador (ES/EN)
Then el email de visitante no contiene importes, horas ni días laborables; muestra índice de exposición y nivel de riesgo con la lectura que corresponde;
And el copy de un lead Google Workspace cualificado no lo rechaza ni promete una auditoría exclusiva de M365;
And los motivos `menos_20_empleados` y `entorno_no_soportado` tienen mensajes específicos;
And el email del operador muestra las etiquetas de las cinco respuestas nuevas, UTM, tags y contacto, sin línea de rol ni impacto en horas/coste;
And Resend y el worker no requieren cambios.
