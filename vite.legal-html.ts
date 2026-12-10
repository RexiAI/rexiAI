// Injects the legal name into index.html's <noscript> at build time, so the
// controller's name reaches non-JS crawlers without being committed to git.
const PLACEHOLDER = '«NOMBRE Y APELLIDOS»'

export function injectLegalName(html: string, env: Record<string, string | undefined>): string {
  const name = env.VITE_LEGAL_NAME?.trim() || PLACEHOLDER
  return html.replaceAll('%VITE_LEGAL_NAME%', name)
}
