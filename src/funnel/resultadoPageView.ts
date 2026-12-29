import { byId, setHidden, setText } from './dom'
import { firstName, PERSONA, RESULTADO_COPY } from './resultadoCopy'
import type { FunnelStoredResult } from './storage'

export type ResultadoView = 'qualified-screen' | 'no-encaja-screen'

export function showResultViews(visible: ResultadoView): void {
  setHidden(byId('qualified-screen'), visible !== 'qualified-screen')
  setHidden(byId('no-encaja-screen'), visible !== 'no-encaja-screen')
}

export function hideResultPage(): void {
  const root = byId('resultado-app')
  if (root) {
    root.hidden = true
    root.replaceChildren()
  }
}

function appendStrong(figure: HTMLElement, text: string): void {
  const strong = document.createElement('strong')
  strong.textContent = text
  figure.append(strong)
}

function renderFigure(result: FunnelStoredResult): void {
  const figure = byId('resultado-figura')
  if (!figure) {
    return
  }
  figure.replaceChildren()
  appendStrong(figure, RESULTADO_COPY.figuraExposicion(result.score, result.nivel))
}

export function renderQualifiedContent(result: FunnelStoredResult): void {
  setText(byId('resultado-saludo'), RESULTADO_COPY.saludo(firstName(result.name ?? '')))
  setText(byId('persona-avatar'), PERSONA.iniciales)
  renderFigure(result)
}

export function showPlanBNotice(link: string): void {
  const anchor = byId<HTMLAnchorElement>('plan-b-link')
  if (anchor) {
    anchor.href = link
    anchor.target = '_blank'
    anchor.rel = 'noopener'
  }
  setHidden(byId('plan-b'), false)
}

export function hidePlanBNotice(): void {
  setHidden(byId('plan-b'), true)
}
