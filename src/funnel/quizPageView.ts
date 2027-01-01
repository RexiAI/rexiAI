import { resolveQuizOptionLabel } from '../domain/regionalCopy'
import type { Locale } from '../i18n/dictionary'
import { QUIZ_MESSAGES } from '../i18n/quizMessages'

import { byId, setHidden, setText } from './dom'
import type { QuizOption, QuizQuestion } from './quizQuestions'

export type FunnelView =
  'quiz-hero' | 'progress' | 'question-card' | 'exit-screen' | 'form-screen' | 'prep-screen'

const VIEW_IDS: readonly FunnelView[] = [
  'quiz-hero',
  'progress',
  'question-card',
  'exit-screen',
  'form-screen',
  'prep-screen',
]

export function showViews(...visible: FunnelView[]): void {
  for (const id of VIEW_IDS) {
    setHidden(byId(id), !visible.includes(id))
  }
}

function syncQuestionHeading(title: string, promoteToH1: boolean): void {
  const existing = byId('question-title')
  if (!existing) {
    return
  }
  const desiredTag = promoteToH1 ? 'H1' : 'H2'
  if (existing.tagName !== desiredTag) {
    const replacement = document.createElement(desiredTag.toLowerCase())
    replacement.id = existing.id
    replacement.className = existing.className
    replacement.textContent = title
    existing.replaceWith(replacement)
    return
  }
  existing.textContent = title
}

function buildOption(label: string, selected: boolean, onPick: () => void): HTMLButtonElement {
  const button = document.createElement('button')
  button.type = 'button'
  button.className = selected ? 'quiz-option quiz-option--selected' : 'quiz-option'
  button.setAttribute('aria-pressed', selected ? 'true' : 'false')
  button.textContent = label
  button.addEventListener('click', onPick)
  return button
}

function setProgressBarValue(pct: number): void {
  const bar = byId<HTMLProgressElement>('progress-bar')
  if (bar) {
    bar.value = pct
  }
}

export function updateProgress(step: number, total: number, locale: Locale): void {
  const pct = Math.round((step / total) * 100)
  setText(byId('progress-text'), QUIZ_MESSAGES[locale].progress.stepLabel(step, total, pct))
  setProgressBarValue(pct)
}

export function updateFinalProgress(locale: Locale): void {
  setText(byId('progress-text'), QUIZ_MESSAGES[locale].progress.finalStepLabel)
  setProgressBarValue(100)
}

interface RenderQuestionInput {
  readonly question: QuizQuestion
  readonly stepIndex: number
  readonly total: number
  readonly selected: string
  readonly locale: Locale
  readonly country?: string
  readonly onSelect: (option: QuizOption) => void
}

export function renderQuestion(input: RenderQuestionInput): void {
  const copy = QUIZ_MESSAGES[input.locale].questions[input.question.id]
  syncQuestionHeading(copy.title, input.stepIndex > 0)
  const options = byId('question-options')
  if (options) {
    options.replaceChildren(
      ...input.question.options.map((option) => {
        const label = resolveQuizOptionLabel({
          locale: input.locale,
          questionId: input.question.id,
          optionValue: option.value,
          country: input.country,
          defaultLabel: copy.options[option.value] ?? option.label,
        })
        return buildOption(label, input.selected === option.value, () => input.onSelect(option))
      })
    )
  }
  updateProgress(input.stepIndex + 1, input.total, input.locale)
  setHidden(byId('back-btn'), input.stepIndex === 0)
}

export function setOptionsLocked(locked: boolean): void {
  byId('question-options')?.classList.toggle('funnel-options--locked', locked)
}
