export type NavigateFn = (path: string) => void

export function browserNavigate(path: string): void {
  window.location.assign(path)
}
