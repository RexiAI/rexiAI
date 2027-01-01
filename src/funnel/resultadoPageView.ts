import { byId, setHidden, setText } from './dom'
import { firstName, PERSONA, RESULTADO_CONTENT } from './resultadoContent'
import { buildDiagnosticPoints, type DiagnosticPoint } from './resultadoInsights'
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
  appendStrong(figure, RESULTADO_CONTENT.figuraExposicion(result.score, result.nivel))
}

function renderAvatarInitials(container: HTMLElement): void {
  container.replaceChildren(document.createTextNode(PERSONA.iniciales))
  container.setAttribute('aria-hidden', 'true')
}

function createAvatarImage(src: string, onFallback: () => void): HTMLImageElement {
  const img = document.createElement('img')
  img.src = src
  img.alt = PERSONA.nombre
  img.className = 'funnel-persona__img'
  img.width = 82
  img.height = 82
  img.decoding = 'async'
  img.addEventListener('error', onFallback, { once: true })
  return img
}

export function renderPersonaAvatar(
  container: HTMLElement | null,
  foto: string = PERSONA.foto
): void {
  if (!container) {
    return
  }
  const src = foto.trim()
  if (!src) {
    renderAvatarInitials(container)
    return
  }
  container.removeAttribute('aria-hidden')
  const img = createAvatarImage(src, () => renderAvatarInitials(container))
  container.replaceChildren(img)
}

function createDiagnosticItem(point: DiagnosticPoint): HTMLLIElement {
  const item = document.createElement('li')
  item.className = 'funnel-insights__item'
  const label = document.createElement('strong')
  label.className = 'funnel-insights__label'
  label.textContent = `${point.label}: `
  item.append(label, document.createTextNode(point.detail))
  return item
}

function renderDiagnosticPoints(result: FunnelStoredResult): void {
  const section = byId('resultado-resumen')
  const list = byId('resultado-puntos')
  if (!section || !list) {
    return
  }
  const points = buildDiagnosticPoints(result.answers)
  list.replaceChildren(...points.map(createDiagnosticItem))
  section.hidden = points.length === 0
}

export function renderQualifiedContent(result: FunnelStoredResult): void {
  setText(byId('resultado-saludo'), RESULTADO_CONTENT.saludo(firstName(result.name ?? '')))
  renderPersonaAvatar(byId('persona-avatar'))
  renderFigure(result)
  renderDiagnosticPoints(result)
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
