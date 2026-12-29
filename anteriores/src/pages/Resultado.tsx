import { useEffect, useRef, useState } from 'react'

import { LegalPageNav } from '../components/LegalPageNav'
import { QuizFooter } from '../components/quiz/QuizFooter'
import { ResultadoNotQualified } from '../components/quiz/ResultadoNotQualified'
import {
  DEFAULT_CALENDAR_EMBED_URL,
  ResultadoQualified,
} from '../components/quiz/ResultadoQualified'
import { SkipLink } from '../components/SkipLink'
import { hasMarketingConsent } from '../domain/cookieConsent'
import { buildPrefilledCalendarUrl } from '../domain/quizCalendarUrl'
import { readQuizResult, type StoredQuizResult } from '../domain/quizStorage'
import { captureAttribution, getWindowFbq, trackViewCalendar } from '../domain/quizTracking'
import { toSafeHttpsUrl } from '../domain/quizValidation'
import { useI18n } from '../i18n/I18nContext'
import { RESULT_QUALIFIED_COPY } from '../i18n/resultCopy'

import { navigateTo } from './routing'
import './QuizForm.css'
import './Quiz.css'
import './Resultado.css'
import './ResultadoEmbed.css'

export interface ResultadoProps {
  calendarEmbedUrl?: string
  vslEmbedUrl?: string
  noEncajaWebhookUrl?: string
  onRedirect?: (path: string) => void
}

function resolveCalendarUrl(override?: string): string {
  const candidate = override !== undefined ? override : import.meta.env.VITE_CALENDAR_EMBED_URL
  return toSafeHttpsUrl(candidate) ?? DEFAULT_CALENDAR_EMBED_URL
}

function resolveVslUrl(override?: string): string | null {
  const candidate = override !== undefined ? override : import.meta.env.VITE_VSL_EMBED_URL
  return toSafeHttpsUrl(candidate)
}

const DEFAULT_NOENCAJE_WEBHOOK_URL = '/api/quiz-noencaja'

function resolveNoEncajaUrl(override?: string): string {
  if (override !== undefined) {
    return override
  }
  return import.meta.env.VITE_QUIZ_NOENCAJE_WEBHOOK_URL?.trim() || DEFAULT_NOENCAJE_WEBHOOK_URL
}

export function Resultado({
  calendarEmbedUrl,
  vslEmbedUrl,
  noEncajaWebhookUrl,
  onRedirect,
}: ResultadoProps) {
  const { locale } = useI18n()
  const [result] = useState<StoredQuizResult | null>(() => readQuizResult())
  const trackedRef = useRef(false)

  useEffect(() => {
    captureAttribution()
    if (!result) {
      if (onRedirect) {
        onRedirect('/quiz')
      } else {
        navigateTo('/quiz')
      }
      return
    }
    document.title = RESULT_QUALIFIED_COPY[locale].documentTitle
    if (result.encaja && !trackedRef.current && hasMarketingConsent()) {
      trackedRef.current = true
      trackViewCalendar(getWindowFbq(), result.costeOportunidad)
    }
    return () => {
      document.title = 'RexiAI'
    }
  }, [result, onRedirect, locale])

  if (!result) {
    return null
  }

  return (
    <div className="resultado-page">
      <SkipLink />
      <LegalPageNav showLanguageSwitcher={true} />
      <main id="main" className="resultado-main">
        {result.encaja ? (
          <ResultadoQualified
            result={result}
            calendarUrl={buildPrefilledCalendarUrl(resolveCalendarUrl(calendarEmbedUrl), result)}
            vslUrl={resolveVslUrl(vslEmbedUrl)}
          />
        ) : (
          <ResultadoNotQualified
            result={result}
            noEncajaWebhookUrl={resolveNoEncajaUrl(noEncajaWebhookUrl)}
          />
        )}
      </main>
      <QuizFooter />
    </div>
  )
}
