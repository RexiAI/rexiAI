import type { VisitorEmailModel } from './visitorDiagnosticModel.js'

export function renderVisitorText(model: VisitorEmailModel): string {
  const { copy } = model
  return [
    copy.eyebrow,
    copy.headline(model.name),
    copy.disclaimer,
    '',
    copy.exposureLabel,
    model.scoreText,
    `${copy.levelLabel}: ${model.levelLabel}`,
    '',
    model.reading,
    '',
    copy.footerWhy,
    'https://www.rexi-ai.com',
    'https://www.rexi-ai.com/privacy',
  ].join('\n')
}
