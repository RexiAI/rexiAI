import type { ApiResponse } from '../httpTypes.js'

export interface ErrorEnvelope {
  status: number
  code: string
  message: string
}

/** The admin API's one error envelope shape (mirrors the rest of api/). */
export function errorResponse(res: ApiResponse, err: ErrorEnvelope): void {
  res.status(err.status).json({ error: { code: err.code, message: err.message } })
}

/** Every admin response is private: never cached by browsers or proxies. */
export function noStore(res: ApiResponse): void {
  if (res.setHeader) {
    res.setHeader('Cache-Control', 'no-store')
  }
}

export function setResponseHeader(res: ApiResponse, name: string, value: string): void {
  if (res.setHeader) {
    res.setHeader(name, value)
  }
}

/** 204 with no body (Set-Cookie callers set the header first). */
export function noContent(res: ApiResponse): void {
  res.status(204)
  if (res.end) {
    res.end()
  }
}
