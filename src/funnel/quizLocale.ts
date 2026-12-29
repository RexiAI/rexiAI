import type { Locale } from '../i18n/dictionary'
import { QUIZ_MESSAGES } from '../i18n/quizMessages'

export const QUIZ_LOCALE_STORAGE_KEY = 'rexi-locale'

function parseLocale(value: string | null): Locale | null {
  if (value === 'es' || value === 'en') {
    return value
  }
  return null
}

function readUrlLocale(): Locale | null {
  if (typeof window === 'undefined') {
    return null
  }
  const params = new URLSearchParams(window.location.search)
  return parseLocale(params.get('lang'))
}

function readStoredLocale(): Locale | null {
  try {
    return parseLocale(localStorage.getItem(QUIZ_LOCALE_STORAGE_KEY))
  } catch {
    return null
  }
}

function writeStoredLocale(locale: Locale): void {
  try {
    localStorage.setItem(QUIZ_LOCALE_STORAGE_KEY, locale)
  } catch {
    // Ignore storage quota/privacy restrictions
  }
}

function syncUrlLocale(locale: Locale): void {
  if (typeof window === 'undefined') {
    return
  }
  const url = new URL(window.location.href)
  url.searchParams.set('lang', locale)
  const relative = `${url.pathname}${url.search}${url.hash}`
  try {
    window.history.replaceState(null, '', relative)
  } catch {
    // Cross-origin mocked location in tests
  }
  if (window.location instanceof URL && window.location.search !== url.search) {
    window.location.search = url.search
  }
}

export function resolveQuizLocale(): Locale {
  return readUrlLocale() ?? readStoredLocale() ?? 'es'
}

export function applyQuizLocale(locale: Locale): void {
  writeStoredLocale(locale)
  syncUrlLocale(locale)
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale
    document.title = QUIZ_MESSAGES[locale].documentTitle
  }
}
