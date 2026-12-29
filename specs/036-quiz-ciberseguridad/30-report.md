# 30-report — 036-quiz-ciberseguridad

Autopilot: true
Autopilot decisions: 0

## Resumen

Se sustituye el cuestionario genérico de IA Founders/Cuadra por el quiz de ciberseguridad de RexiAI sobre la arquitectura estática existente. El foco es Microsoft 365; Google Workspace se permite con menor prioridad y los demás entornos salen por el filtro de Q1. Se eliminan el rol y la narrativa de horas/coste; el resultado, los emails y los tags hablan de exposición. No cambian Airtable, Cal.com, Meta CAPI, la cola outbox ni el consentimiento.

## Cambios principales

- `src/funnel/quizQuestions.ts`, `quizQuestionsDataA.ts`, `quizQuestionsDataB.ts`, `quizTypes.ts`, `quizScoring.ts`: cinco preguntas, pesos 20/30/20/20/10, corte 40, topes rojos 38/20, tope naranja 38, Google permitido, `otro` con salida y `menos_20` excluido.
- `quizPayload.ts`, `payloadFields.ts`, `quizPageSubmit.ts`, `storage.ts`: respuestas de ciberseguridad, tags nuevos, sin `horas_anuales`, `dias_laborables_anuales` ni `coste_oportunidad`; `parseQuizSubmit` sigue aceptando el payload.
- `quiz.html`, `resultado.html`, `resultadoCopy.ts`, `resultadoPageView.ts`, `resultadoPage.ts`: copy de exposición, figura score/nivel, sin importes; `VeCalendario` sin valor monetario; sin campo de rol.
- `api/_lib/quiz/quizEmailBody.ts`, `visitorDiagnostic*`: emails sin coste/horas, con índice de exposición/nivel, copy Google-compatible y motivos de descarte; sin línea de rol ni bloque de impacto.
- `README.md`: describe el funnel de ciberseguridad y el filtro `otro`.
- Tests: 035/033 actualizados + `AC-036-quiz-ciberseguridad.test.ts` (6 escenarios) y evidencia E2E en `verification/preview-e2e.json`.

## Pruebas finales

Final test status: green — `npm test`: 110 test files passed, 582 tests passed.

Actualización: `npm run build` (TypeScript + Vite) terminó correctamente y emite `dist/index.html`, `dist/quiz.html`, `dist/resultado.html`, `dist/gracias.html`.

## Gates

| Gate | Command | Exit | Verdict |
|---|---|---|---|
| traceability | `.standards/scripts/check-scenario-traceability.sh --spec 036-quiz-ciberseguridad` | 0 | PASS — 6/6 scenarios traced |
| full test suite | `npm test` | 0 | PASS — 110 files / 582 tests |
| lint | `npm run lint -- --quiet` | 0 | PASS — 0 errors |
| format | `npm run format:check` | 0 | PASS — all matched files use Prettier |
| build | `npm run build` | 0 | PASS — four HTML entries emitted |
| design principles | `.standards/scripts/check-code-principles.sh -BaseRef main` | 0 | PASS — 0 FAIL, 5 WARN |
| principles budget | `.standards/scripts/principles-budget.sh --strict` | 0 | PASS — no changed file OVER after split |
| secrets | `.standards/scripts/check-no-hardcoded-secrets.sh` | 0 | PASS |
| preview E2E | Brave 159, preview `rexi-9pnt1duk2...` | 0 | PASS — 55 checks / 0 failed |
| preview integration | lead + worker + signed Cal booking | 0 | PASS — 6/6 + 2/2 jobs; Airtable `Agendado`; test data cleaned |
| mutation | `.standards/scripts/run-mutation.sh --base main --budget 300` | not completed | 960 mutants across 21 changed files; Stryker estimated >1h44m; budget insufficient. No score claimed. |

## Mutation testing

Not completed. The scoped Stryker run was started with a 300s budget but the tool estimated more than one hour forty minutes for the 960 mutants found in changed files. It was stopped; no mutation score is claimed. The functional, type, build, lint, format, traceability and design-principles gates are green, and the preview E2E/integration evidence is recorded in `25-verification.md`.

## Remediation record

none — no Phase 1/2/3 re-delegation. The initial build surfaced ESM extension/type errors after splitting the question data; these were fixed before the final gate run.

## Despliegue

Preview only: `https://rexi-9pnt1duk2-danielbueno76-4270s-projects.vercel.app` (commit `395ee63`). No merge, no tag, no production deploy; autopilot never-list respected. The draft PR remains for owner review.

## Pendiente para el propietario

- Revisar la preview y la PR en borrador.
- Decidir si más adelante quiere columnas nuevas en Airtable para entorno/exposición/catalizador/tier (fuera de esta fase).
- Definir si `Opportunity Value` debe seguir a 0 o usar un proxy comercial interno.
