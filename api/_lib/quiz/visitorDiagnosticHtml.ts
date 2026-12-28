import { escapeHtml } from '../../../src/domain/emailHtml.js'

import {
  renderFooter,
  renderReading,
  renderSummary,
} from './visitorDiagnosticHtmlSummaryParts.js'
import { renderHeader, renderHighlight, renderOpening } from './visitorDiagnosticHtmlTopParts.js'
import type { VisitorEmailModel } from './visitorDiagnosticModel.js'
import { VISITOR_TOKENS as T } from './visitorDiagnosticTokens.js'

function shellHead(model: VisitorEmailModel): string[] {
  return [
    '<!DOCTYPE html>',
    `<html lang="${model.locale}">`,
    '<head>',
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    '<meta name="color-scheme" content="dark" />',
    '<meta name="supported-color-schemes" content="dark" />',
    `<title>${escapeHtml(model.subject)}</title>`,
    '<style>',
    '@media (max-width: 620px) { .card { width: 100% !important; } }',
    '</style>',
    '</head>',
  ]
}

export function renderVisitorHtml(model: VisitorEmailModel): string {
  return [
    ...shellHead(model),
    `<body style="margin:0;padding:0;background-color:${T.outerBg};color:${T.primary};font-family:${T.sans};">`,
    `<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${escapeHtml(model.preheader)}</div>`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:${T.outerBg};width:100%;">`,
    '<tr><td align="center" style="padding:32px 16px;">',
    `<table role="presentation" class="card" width="640" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:640px;background-color:${T.cardBg};border-radius:14px;border:1px solid ${T.border};">`,
    renderHeader(),
    renderOpening(model),
    renderHighlight(model),
    renderSummary(model),
    renderReading(model),
    renderFooter(model),
    '</table>',
    '</td></tr>',
    '</table>',
    '</body>',
    '</html>',
  ].join('')
}
