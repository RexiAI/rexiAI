import { escapeHtml } from '../../../src/domain/emailHtml.js'

import type { VisitorEmailModel } from './visitorDiagnosticModel.js'
import { VISITOR_TOKENS as T } from './visitorDiagnosticTokens.js'

export function renderSummary(model: VisitorEmailModel): string {
  const { copy } = model
  const rows: Array<[string, string]> = [
    [copy.levelLabel, model.levelLabel],
    [copy.scoreLabel, model.scoreText],
    [copy.daysLabel, String(model.days)],
    [copy.exposureLabel, model.scoreText],
  ]
  const body = rows
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 0;font-family:${T.sans};font-size:14px;color:${T.muted};">${escapeHtml(label)}</td>` +
        `<td align="right" style="padding:6px 0;font-family:${T.sans};font-size:14px;color:${T.primary};"><strong>${escapeHtml(value)}</strong></td></tr>`
    )
    .join('')
  return [
    '<tr><td style="padding:32px 32px 0 32px;">',
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${T.border};border-radius:8px;">${body}</table>`,
    '</td></tr>',
  ].join('')
}

export function renderReading(model: VisitorEmailModel): string {
  return [
    '<tr><td style="padding:24px 32px 0 32px;">',
    `<p style="margin:0;font-family:${T.sans};font-size:15px;line-height:1.6;color:${T.primary};">${escapeHtml(model.reading)}</p>`,
    '</td></tr>',
  ].join('')
}

export function renderFooter(model: VisitorEmailModel): string {
  const { copy } = model
  return [
    '<tr><td style="padding:32px 32px 32px 32px;">',
    `<p style="margin:0 0 8px 0;font-family:${T.sans};font-size:13px;line-height:1.6;color:${T.muted};">${escapeHtml(copy.footerWhy)}</p>`,
    `<p style="margin:0;font-family:${T.sans};font-size:13px;line-height:1.6;color:${T.muted};">`,
    `<a href="https://www.rexi-ai.com" style="color:${T.gold};text-decoration:underline;">${escapeHtml(copy.footerSite)}</a>`,
    ' · ',
    `<a href="https://www.rexi-ai.com/privacy" style="color:${T.gold};text-decoration:underline;">${escapeHtml(copy.privacyLabel)}</a>`,
    '</p>',
    '</td></tr>',
  ].join('')
}
