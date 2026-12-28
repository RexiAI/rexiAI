import type { ApiRequest, ApiResponse } from '../httpTypes.js'

export function headerValue(req: ApiRequest, name: string): string {
  const headers = req.headers ?? {}
  const target = name.toLowerCase()
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() !== target) continue
    const first = Array.isArray(value) ? value[0] : value
    return typeof first === 'string' ? first.trim() : ''
  }
  return ''
}

export interface ErrorInput {
  res: ApiResponse
  status: number
  code: string
  message: string
}

export function sendError(input: ErrorInput): void {
  const status = input.status
  input.res.status(status).json({ error: { code: input.code, message: input.message } })
}
