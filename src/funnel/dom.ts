export function byId<T extends HTMLElement = HTMLElement>(id: string): T | null {
  return document.getElementById(id) as T | null
}

export function setHidden(element: HTMLElement | null, hidden: boolean): void {
  if (element) {
    element.hidden = hidden
  }
}

export function setText(element: HTMLElement | null, text: string): void {
  if (element) {
    element.textContent = text
  }
}

export function setAttr(element: HTMLElement | null, name: string, value: string): void {
  if (element) {
    element.setAttribute(name, value)
  }
}
