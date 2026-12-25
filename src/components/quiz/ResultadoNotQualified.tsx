import { useState, type FormEvent } from 'react'

import { hasMarketingConsent } from '../../domain/cookieConsent'
import type { DisqualifyReason } from '../../domain/quizScoring'
import type { StoredQuizResult } from '../../domain/quizStorage'
import { readAttribution, readMetaCookies } from '../../domain/quizTracking'
import { buildNoEncajaWebhookPayload, postWebhook } from '../../domain/quizWebhook'

import { ResultadoFollowUpForm } from './ResultadoFollowUpForm'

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

async function dispatchNoEncajaFollowUp(
  webhookUrl: string,
  result: StoredQuizResult,
  fields: { nombre: string; email: string; mensaje: string },
): Promise<void> {
  const attribution = readAttribution()
  const metaCookies = hasMarketingConsent()
    ? readMetaCookies(document.cookie || '', attribution.fbclid)
    : { fbp: '', fbc: '' }
  const payload = buildNoEncajaWebhookPayload({
    nombre: fields.nombre.trim(),
    email: fields.email.trim(),
    mensaje: fields.mensaje.trim(),
    disqualifyReason: result.disqualifyReason,
    score: result.score,
    entornoOtro: result.entorno_otro ?? '',
    answers: result.answers,
    attribution,
    metaCookies,
    eventSourceUrl: window.location?.href ?? '',
  })
  await postWebhook(webhookUrl, payload)
}

export function ResultadoNotQualified({
  result,
  noEncajaWebhookUrl,
}: ResultadoNotQualifiedProps) {
  const [nombre, setNombre] = useState(result.contact?.nombre ?? '')
  const [email, setEmail] = useState(result.contact?.email ?? '')
  const [mensaje, setMensaje] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [sending, setSending] = useState(false)
  const explanation = explainReason(result.disqualifyReason)

  async function handleFollowUpSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSending(true)
    await dispatchNoEncajaFollowUp(noEncajaWebhookUrl, result, { nombre, email, mensaje })
    setSending(false)
    setSubmitted(true)
  }

  return (
    <div className="resultado-stack">
      <section className="resultado-hero" aria-labelledby="resultado-no-title">
        <span className="resultado-badge resultado-badge--muted">
          Resultado del diagnóstico · Sin encaje inmediato
        </span>
        <h1 id="resultado-no-title" className="resultado-hero__title">
          {explanation.heading}
        </h1>
        <p className="resultado-hero__subtitle">{explanation.body}</p>
      </section>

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

      <section className="resultado-card" aria-labelledby="resultado-followup-title">
        <h2 id="resultado-followup-title" className="resultado-section-title">
          ¿Aun así quieres que lo miremos?
        </h2>
        <p className="resultado-card__desc">
          Si tienes un caso particular (auditoría de cliente, entorno híbrido o crecimiento rápido),
          déjanos contexto y lo revisamos manualmente.
        </p>
        {submitted ? (
          <p className="resultado-confirmation" role="status">
            Hemos recibido tu solicitud. Si podemos ayudarte con tu caso concreto, te responderemos
            por email en menos de 48 horas laborables.
          </p>
        ) : (
          <ResultadoFollowUpForm
            nombre={nombre}
            email={email}
            mensaje={mensaje}
            sending={sending}
            onChangeNombre={setNombre}
            onChangeEmail={setEmail}
            onChangeMensaje={setMensaje}
            onSubmit={handleFollowUpSubmit}
          />
        )}
      </section>
    </div>
  )
}
