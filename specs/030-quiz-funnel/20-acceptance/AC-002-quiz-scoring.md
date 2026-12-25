# Task 2: Quiz domain — questions, scoring, entorno_otro & impact calculation

## AC-030-06 — High-fit M365 company qualifies with expected annual hours and categories
Given answers: `entorno` M365, `ia_confidencial` sin controles DLP, `frecuencia_fuga` todos los días, `normativa_brechas` exigencia normativa, `horas_manuales` más de 10h (`horasSemana: 12`), `empleados` 50-150, and `rol` "Yo"
When `evaluateQuiz` is called
Then `score` is 100 and `encaja` is true
And `horasAnuales` is 576 (`12 * 48`) and `diasLaborablesAnuales` is 72 (`576 / 8`)
And the result includes all 4 exposure categories (`Entorno y control IA`, `Exposición y compartición`, `Cumplimiento y brechas`, `Carga manual y tamaño`)

## AC-030-07 — "Otro entorno" with non-empty comment passes to evaluation without disqualifying
Given `entorno` is "Otro entorno / servidores propios" with `entornoOtro: "Servidores on-premise + Nextcloud"`
And all other answers are high-fit with `empleados` 50-150
When `evaluateQuiz` is called
Then `entorno` contributes score 65 with flag `'orange'` and `disqualify: false`
And `encaja` is true and `entorno_otro` is `"Servidores on-premise + Nextcloud"`

## AC-030-08 — "Otro entorno" left blank disqualifies the lead
Given `entorno` is "Otro entorno / servidores propios" with `entornoOtro: "   "`
And all other answers are high-fit
When `evaluateQuiz` is called
Then `score` is 0, `encaja` is false, and `disqualifyReason` indicates empty custom environment

## AC-030-09 — Company with fewer than 20 employees is disqualified
Given `empleados` is "Menos de 20 empleados"
And all other answers are high-fit
When `evaluateQuiz` is called
Then `score` is 0, `encaja` is false, and `disqualifyReason` indicates company size below 20

## AC-030-10 — Red flag caps apply when not directly disqualified
Given an evaluation input with 1 non-disqualifying red flag
When score caps are applied
Then the resulting `score` is capped at 38 and `encaja` is false
And with 2 or more non-disqualifying red flags the resulting `score` is capped at 20

## AC-030-11 — Qualification boundary at score 40
Given no disqualifier and no red flags
When the weighted score is 40
Then `encaja` is true
And when the weighted score is 39
Then `encaja` is false
