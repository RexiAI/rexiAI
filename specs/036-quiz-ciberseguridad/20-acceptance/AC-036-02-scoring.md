# AC-036-02 — Scoring, Google Workspace y exclusiones

## AC-036-02

Given un conjunto de respuestas del quiz de ciberseguridad
When se calcula `calcular(answers)`
Then el score es la media ponderada redondeada de 0 a 100, `encaja` exige score ≥ 40 y los niveles son crítico/alto/medio/no_encaja;
And un perfil M365 con exposición alta, catalizador real, 50–150 empleados y urgencia inmediata cualifica y puede ser prioridad alta;
And un perfil Google Workspace con el resto de respuestas fuertes puede cualificar y nunca es prioridad alta;
And `otro` queda en rojo y por debajo del corte; `menos_20` queda en rojo y por debajo del corte;
And una red flag limita a 38 y dos o más a 20;
And dos o más flags naranjas limitan a 38 y hacen `encaja=false`.
