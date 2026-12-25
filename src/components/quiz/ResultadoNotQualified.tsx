import { LEGAL_ENTITY } from '../../content/legalEntity'
import type { DisqualifyReason } from '../../domain/quizScoring'
import type { StoredQuizResult } from '../../domain/quizStorage'

import { ResultadoFollowUpForm } from './ResultadoFollowUpForm'
import { useNoEncajaFollowUp } from './useNoEncajaFollowUp'

interface ResultadoNotQualifiedProps {
  result: StoredQuizResult
  noEncajaWebhookUrl: string
}

const PRACTICAL_STEPS = [
  'Activa autenticación multifactor (MFA) obligatoria en todas las cuentas corporativas y revisa los permisos de enlaces públicos.',
  'Publica una guía interna clara sobre qué datos confidenciales (nóminas, contratos, código) no deben pegarse en herramientas de IA públicas.',
  'Revisa trimestralmente las cuentas con privilegios de administrador y desactiva accesos de antiguos colaboradores o proveedores.',
] as const

function explainReason(reason: DisqualifyReason): { heading: string; body: string } {
  if (reason === 'menos_20_empleados') {
    return {
      heading: 'Actualmente trabajamos con empresas a partir de 20 empleados',
      body: 'Con menos de 20 empleados (<20 empleados), una auditoría DLP corporativa y despliegue de automatización suele ser sobredimensionada frente a controles básicos de tenant.',
    }
  }
  if (reason === 'entorno_sin_especificar') {
    return {
      heading: 'Necesitamos conocer tu entorno técnico para evaluar el encaje',
      body: 'Has seleccionado otro entorno sin especificar qué plataforma o servidores propios utilizáis, por lo que no podemos estimar aún la viabilidad técnica del diagnóstico DLP.',
    }
  }
  return {
    heading: 'En este momento tu prioridad DLP parece baja para una auditoría completa',
    body: 'Según tus respuestas, hoy no existe suficiente exposición o urgencia operativa para justificar un proyecto de auditoría y despliegue DLP.',
  }
}

function NotQualifiedHero({ reason }: { reason: DisqualifyReason }) {
  const explanation = explainReason(reason)
  return (
    <section className="resultado-hero" aria-labelledby="resultado-no-title">
      <span className="resultado-badge resultado-badge--muted">
        Resultado del diagnóstico · Sin encaje inmediato
      </span>
      <h1 id="resultado-no-title" className="resultado-hero__title">
        {explanation.heading}
      </h1>
      <p className="resultado-hero__subtitle">{explanation.body}</p>
    </section>
  )
}

function PracticalStepsCard() {
  return (
    <section className="resultado-card" aria-labelledby="resultado-steps-title">
      <h2 id="resultado-steps-title" className="resultado-section-title">
        Pasos prácticos que puedes aplicar hoy mismo
      </h2>
      <ol className="resultado-steps">
        {PRACTICAL_STEPS.map((step) => (
          <li key={step} className="resultado-steps__item">
            {step}
          </li>
        ))}
      </ol>
    </section>
  )
}

function FollowUpConfirmation() {
  return (
    <p className="resultado-confirmation" role="status">
      Hemos recibido tu solicitud. Si podemos ayudarte con tu caso concreto, te responderemos por
      email en menos de 48 horas laborables.
    </p>
  )
}

function FollowUpError() {
  const mailto = `mailto:${LEGAL_ENTITY.email}?subject=${encodeURIComponent('Consulta diagnóstico RexiAI')}`
  return (
    <p className="quiz-field__error" role="alert">
      No hemos podido enviar tu consulta automáticamente. Inténtalo de nuevo o escríbenos
      directamente a <a href={mailto}>{LEGAL_ENTITY.email}</a>.
    </p>
  )
}

function FollowUpCard({ result, noEncajaWebhookUrl }: ResultadoNotQualifiedProps) {
  const { submitted, failed, formProps } = useNoEncajaFollowUp(result, noEncajaWebhookUrl)
  return (
    <section className="resultado-card" aria-labelledby="resultado-followup-title">
      <h2 id="resultado-followup-title" className="resultado-section-title">
        ¿Aun así quieres que lo miremos?
      </h2>
      <p className="resultado-card__desc">
        Si tienes un caso particular (auditoría de cliente, entorno híbrido o crecimiento rápido),
        déjanos contexto y lo revisamos manualmente.
      </p>
      {failed && <FollowUpError />}
      {submitted ? <FollowUpConfirmation /> : <ResultadoFollowUpForm {...formProps} />}
    </section>
  )
}

export function ResultadoNotQualified(props: ResultadoNotQualifiedProps) {
  return (
    <div className="resultado-stack">
      <NotQualifiedHero reason={props.result.disqualifyReason} />
      <PracticalStepsCard />
      <FollowUpCard {...props} />
    </div>
  )
}
