import { escapeHtml } from '../../../src/domain/emailHtml.js'

import type { VisitorEmailModel } from './visitorDiagnosticModel.js'
import { VISITOR_TOKENS as T } from './visitorDiagnosticTokens.js'

export function renderHeader(): string {
  return [
    '<tr><td style="padding:32px 32px 8px 32px;">',
    '<img src="https://www.rexi-ai.com/logo.png" alt="RexiAI" width="132" style="display:block;border:0;height:auto;margin-bottom:12px;" />',
    `<div style="font-family:${T.sans};font-size:13px;letter-spacing:0.18em;text-transform:uppercase;color:${T.gold};">RexiAI</div>`,
    '</td></tr>',
  ].join('')
}

export function renderOpening(model: VisitorEmailModel): string {
  const { copy } = model
  const headline = escapeHtml(copy.headline(model.name))
  return [
    '<tr><td style="padding:24px 32px 0 32px;">',
    `<p style="margin:0 0 8px 0;font-family:${T.sans};font-size:12px;letter-spacing:0.2em;text-transform:uppercase;color:${T.gold};">${escapeHtml(copy.eyebrow)}</p>`,
    `<h1 style="margin:0 0 12px 0;font-family:${T.serif};font-size:28px;line-height:1.25;color:${T.primary};">${headline}</h1>`,
    `<p style="margin:0;font-family:${T.sans};font-size:15px;line-height:1.6;color:${T.muted};">${escapeHtml(copy.disclaimer)}</p>`,
    '</td></tr>',
  ].join('')
}

export function renderHighlight(model: VisitorEmailModel): string {
  const { copy } = model
  return [
    '<tr><td style="padding:32px 32px 0 32px;">',
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${T.panelBg};border-radius:14px;">`,
    '<tr><td style="padding:24px;">',
    `<p style="margin:0 0 8px 0;font-family:${T.sans};font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:${T.gold};">${escapeHtml(copy.exposureLabel)}</p>`,
    `<p style="margin:0 0 8px 0;font-family:${T.serif};font-size:38px;line-height:1.1;color:${T.gold};">${escapeHtml(model.scoreText)}</p>`,
    `<p style="margin:0;font-family:${T.sans};font-size:14px;line-height:1.5;color:${T.primary};">${escapeHtml(copy.levelLabel)}: <strong>${escapeHtml(model.levelLabel)}</strong></p>`,
    '</td></tr></table>',
    '</td></tr>',
  ].join('')
}
