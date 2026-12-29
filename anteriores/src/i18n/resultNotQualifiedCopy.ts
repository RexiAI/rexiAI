import type { DisqualifyReason } from '../domain/quizScoring'
import type { QuizLocale } from '../domain/quizTypes'

interface ReasonText {
  readonly heading: string
  readonly body: string
}

export interface ResultNotQualifiedCopy {
  readonly badge: string
  readonly reasons: Readonly<{
    menos_20_empleados: ReasonText
    entorno_sin_especificar: ReasonText
    default: ReasonText
  }>
  readonly stepsTitle: string
  readonly steps: readonly string[]
  readonly followUpTitle: string
  readonly followUpDesc: string
  readonly followUpConfirmation: string
  readonly followUpErrorLead: string
  readonly followUpMailSubject: string
  readonly nameLabel: string
  readonly emailLabel: string
  readonly messageLabel: string
  readonly messagePlaceholder: string
  readonly submitBtn: string
  readonly sendingBtn: string
}

export const RESULT_NOT_QUALIFIED_COPY: Readonly<Record<QuizLocale, ResultNotQualifiedCopy>> = {
  es: {
    badge: 'Resultado del diagnóstico · Sin encaje inmediato',
    reasons: {
      menos_20_empleados: {
        heading: 'Actualmente trabajamos con empresas a partir de 20 empleados',
        body: 'Con menos de 20 empleados (<20 empleados), una auditoría DLP corporativa y despliegue de automatización suele ser sobredimensionada frente a controles básicos de tenant.',
      },
      entorno_sin_especificar: {
        heading: 'Necesitamos conocer tu entorno técnico para evaluar el encaje',
        body: 'Has seleccionado otro entorno sin especificar qué plataforma o servidores propios utilizáis, por lo que no podemos estimar aún la viabilidad técnica del diagnóstico DLP.',
      },
      default: {
        heading: 'En este momento tu prioridad DLP parece baja para una auditoría completa',
        body: 'Según tus respuestas, hoy no existe suficiente exposición o urgencia operativa para justificar un proyecto de auditoría y despliegue DLP.',
      },
    },
    stepsTitle: 'Pasos prácticos que puedes aplicar hoy mismo',
    steps: [
      'Activa autenticación multifactor (MFA) obligatoria en todas las cuentas corporativas y revisa los permisos de enlaces públicos.',
      'Publica una guía interna clara sobre qué datos confidenciales (nóminas, contratos, código) no deben pegarse en herramientas de IA públicas.',
      'Revisa trimestralmente las cuentas con privilegios de administrador y desactiva accesos de antiguos colaboradores o proveedores.',
    ],
    followUpTitle: '¿Aun así quieres que lo miremos?',
    followUpDesc:
      'Si tienes un caso particular (auditoría de cliente, entorno híbrido o crecimiento rápido), déjanos contexto y lo revisamos manualmente.',
    followUpConfirmation:
      'Hemos recibido tu solicitud. Si podemos ayudarte con tu caso concreto, te responderemos por email en menos de 48 horas laborables.',
    followUpErrorLead:
      'No hemos podido enviar tu consulta automáticamente. Inténtalo de nuevo o escríbenos directamente a',
    followUpMailSubject: 'Consulta diagnóstico RexiAI',
    nameLabel: 'Nombre',
    emailLabel: 'Email',
    messageLabel: 'Cuéntanos brevemente tu contexto',
    messagePlaceholder: 'Entorno técnico, motivo de la consulta o plazo...',
    submitBtn: 'Enviar consulta',
    sendingBtn: 'Enviando...',
  },
  en: {
    badge: 'Diagnostic result · Not an immediate fit',
    reasons: {
      menos_20_empleados: {
        heading: 'We currently work with companies of 20 or more employees',
        body: 'With fewer than 20 employees (<20 employees), a corporate DLP audit and automation deployment is usually oversized compared to basic tenant controls.',
      },
      entorno_sin_especificar: {
        heading: 'We need to know your technical environment to assess fit',
        body: 'You selected another environment without specifying which platform or self-hosted servers you use, so we cannot yet estimate the technical feasibility of the DLP diagnostic.',
      },
      default: {
        heading: 'Your current DLP priority appears low for a full audit',
        body: 'Based on your answers, there is not currently enough exposure or operational urgency to justify a full DLP audit and deployment project.',
      },
    },
    stepsTitle: 'Practical steps you can apply today',
    steps: [
      'Enable mandatory multi-factor authentication (MFA) across all corporate accounts and review public link permissions.',
      'Publish clear internal guidelines on which confidential data (payroll, contracts, source code) must never be pasted into public AI tools.',
      'Review administrator accounts quarterly and revoke access for former staff or external vendors.',
    ],
    followUpTitle: 'Still want us to take a look?',
    followUpDesc:
      'If you have a specific case (client audit, hybrid environment, or rapid growth), share some context and we will review it manually.',
    followUpConfirmation:
      'We received your inquiry. If we can help with your specific case, we will reply by email within 48 business hours.',
    followUpErrorLead:
      'We could not send your inquiry automatically. Please try again or email us directly at',
    followUpMailSubject: 'RexiAI diagnostic inquiry',
    nameLabel: 'Name',
    emailLabel: 'Email',
    messageLabel: 'Tell us briefly about your context',
    messagePlaceholder: 'Technical environment, reason for reaching out, or timeline...',
    submitBtn: 'Send inquiry',
    sendingBtn: 'Sending...',
  },
}

export function resolveReasonText(reason: DisqualifyReason, locale: QuizLocale): ReasonText {
  const { reasons } = RESULT_NOT_QUALIFIED_COPY[locale]
  if (reason === 'menos_20_empleados') return reasons.menos_20_empleados
  if (reason === 'entorno_sin_especificar') return reasons.entorno_sin_especificar
  return reasons.default
}
