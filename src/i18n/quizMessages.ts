import type { QuestionId } from '../funnel/quizTypes'

import type { Locale } from './dictionary'
import { QUIZ_EN } from './quizMessagesEn'
import { QUIZ_ES } from './quizMessagesEs'

export interface QuizQuestionMessages {
  readonly title: string
  readonly subtitle: string
  readonly options: Readonly<Record<string, string>>
}

export interface QuizMessages {
  readonly documentTitle: string
  readonly skipToContent: string
  readonly header: {
    readonly brandLabel: string
    readonly homeAriaLabel: string
    readonly langGroupAriaLabel: string
    readonly esLabel: string
    readonly enLabel: string
  }
  readonly hero: {
    readonly titleLead: string
    readonly titleAccent: string
    readonly subtitle: string
  }
  readonly progress: {
    readonly eyebrow: string
    readonly stepLabel: (step: number, total: number, pct: number) => string
    readonly finalStepLabel: string
    readonly ariaLabel: string
  }
  readonly optionsAriaLabel: string
  readonly backLabel: string
  readonly questions: Readonly<Record<QuestionId, QuizQuestionMessages>>
  readonly exit: {
    readonly title: string
    readonly body: string
    readonly backLabel: string
  }
  readonly leadForm: {
    readonly title: string
    readonly subtitle: string
    readonly nameLabel: string
    readonly emailLabel: string
    readonly phoneLabel: string
    readonly phonePrefixAria: string
    readonly phonePlaceholder: string
    readonly countryLabel: string
    readonly countries: Readonly<Record<string, string>>
    readonly companyLabel: string
    readonly backLabel: string
    readonly submitLabel: string
    readonly legalLead: string
    readonly legalLink: string
  }
  readonly loading: {
    readonly title: string
    readonly steps: readonly [string, string, string]
  }
  readonly consent: {
    readonly ariaLabel: string
    readonly text: string
    readonly rejectLabel: string
    readonly acceptLabel: string
  }
  readonly pixel: {
    readonly contentName: string
  }
}

export const QUIZ_MESSAGES: Readonly<Record<Locale, QuizMessages>> = {
  es: QUIZ_ES,
  en: QUIZ_EN,
}
