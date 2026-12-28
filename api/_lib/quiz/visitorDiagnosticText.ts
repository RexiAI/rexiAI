import type { VisitorEmailModel } from './visitorDiagnosticModel.js'

export function renderVisitorText(model: VisitorEmailModel): string {
  const { copy } = model
  return [
    copy.eyebrow,
    copy.headline(model.name),
    copy.disclaimer,
    '',
    copy.costLabel,
    model.costText,
    `${copy.hoursLabel}: ${model.hours}`,
    '',
    `${copy.levelLabel}: ${model.levelLabel}`,
    `${copy.scoreLabel}: ${model.scoreText}`,
    `${copy.daysLabel}: ${model.days}`,
    `${copy.exposureLabel}: ${model.scoreText}`,
    '',
    model.reading,
    '',
    copy.footerWhy,
    'https://www.rexi-ai.com',
    'https://www.rexi-ai.com/privacy',
  ].join('\n')
}
