import type { QuizLocale } from '../../../src/domain/quizTypes.js'

import type { VisitorCopy } from './visitorDiagnosticCopy.js'

export interface VisitorEmailModel {
  readonly copy: VisitorCopy
  readonly locale: QuizLocale
  readonly name: string
  readonly levelLabel: string
  readonly score: number
  readonly cost: number
  readonly hours: number
  readonly days: number
  readonly scoreText: string
  readonly costText: string
  readonly reading: string
  readonly subject: string
  readonly preheader: string
}
