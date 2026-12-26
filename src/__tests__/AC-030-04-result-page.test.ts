import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
  CALENDAR_PROMISE_COPY,
  DEFAULT_CALENDAR_EMBED_URL,
} from '../components/quiz/ResultadoQualified'
import { saveCookieConsent } from '../domain/cookieConsent'
import { evaluateQuiz, type QuizAnswers } from '../domain/quizScoring'
import { buildStoredQuizResult, RESULT_STORAGE_KEY, saveQuizResult } from '../domain/quizStorage'
import { Resultado } from '../pages/Resultado'

const QUALIFIED_ANSWERS: QuizAnswers = {
  entorno: 'm365',
  ia_confidencial: 'sin_controles',
  frecuencia_fuga: 'todos_los_dias',
  normativa_brechas: 'exigencia_normativa',
  horas_manuales: 'mas_10h',
  empleados: '50_150',
}

function seedQualifiedResult() {
  const evaluation = evaluateQuiz(QUALIFIED_ANSWERS, 'yo')
  saveQuizResult(
    buildStoredQuizResult(evaluation, QUALIFIED_ANSWERS, 'yo', {
      nombre: 'Carlos',
      empresa: 'Iberia Tech',
      email: 'carlos@iberia.es',
      telefono: '+34 600111222',
    })
  )
}

function seedSmallCompanyResult() {
  const answers: QuizAnswers = { ...QUALIFIED_ANSWERS, empleados: 'menos_20' }
  const evaluation = evaluateQuiz(answers, 'yo')
  saveQuizResult(
    buildStoredQuizResult(evaluation, answers, 'yo', {
      nombre: 'Lucía',
      empresa: 'Micro Studio',
      email: 'lucia@micro.es',
      telefono: '',
    })
  )
}

describe('AC-030 Task 4 — Result page (/resultado): Cal.com embed, VSL & no-encaja branch', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.pushState({}, '', '/resultado')
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    delete (window as Window & { fbq?: unknown }).fbq
  })

  it('AC-030-17: missing or invalid diag_result redirects to /quiz without rendering a broken report', () => {
    const onRedirect = vi.fn()
    const { container } = render(createElement(Resultado, { onRedirect }))
    expect(onRedirect).toHaveBeenCalledWith('/quiz')
    expect(container.innerHTML).toBe('')

    cleanup()
    localStorage.setItem(RESULT_STORAGE_KEY, '{corrupt')
    const onRedirectCorrupt = vi.fn()
    render(createElement(Resultado, { onRedirect: onRedirectCorrupt }))
    expect(onRedirectCorrupt).toHaveBeenCalledWith('/quiz')
  })

  it('AC-030-18: qualified result renders 576 hours, 72 workdays, 4 categories, Cal.com iframe, promise copy, and fires VeCalendario once when consented', () => {
    seedQualifiedResult()
    const fbqBlocked = vi.fn()
    ;(window as Window & { fbq?: unknown }).fbq = fbqBlocked
    render(createElement(Resultado, { vslEmbedUrl: '' }))
    expect(fbqBlocked).not.toHaveBeenCalled()

    cleanup()
    saveCookieConsent('accepted')
    const fbq = vi.fn()
    ;(window as Window & { fbq?: unknown }).fbq = fbq

    render(createElement(Resultado, { vslEmbedUrl: '' }))

    expect(screen.getByText('576')).toBeInTheDocument()
    expect(screen.getByText('72')).toBeInTheDocument()
    expect(screen.getByText('Entorno y control IA')).toBeInTheDocument()
    expect(screen.getByText('Exposición y compartición')).toBeInTheDocument()
    expect(screen.getByText('Cumplimiento y brechas')).toBeInTheDocument()
    expect(screen.getByText('Carga manual y tamaño')).toBeInTheDocument()
    expect(screen.getByText(CALENDAR_PROMISE_COPY)).toBeInTheDocument()

    const calendarIframe = screen.getByTitle('Reservar sesión de diagnóstico en Cal.com')
    const iframeSrc = calendarIframe.getAttribute('src') ?? ''
    const parsedSrc = new URL(iframeSrc)
    const defaultParsed = new URL(DEFAULT_CALENDAR_EMBED_URL)
    expect(parsedSrc.origin).toBe(defaultParsed.origin)
    expect(parsedSrc.pathname).toBe(defaultParsed.pathname)
    expect(parsedSrc.searchParams.get('embed')).toBe('true')
    expect(parsedSrc.searchParams.get('name')).toBe('Carlos')
    expect(parsedSrc.searchParams.get('email')).toBe('carlos@iberia.es')
    expect(parsedSrc.searchParams.get('phone')).toBe('+34 600111222')
    expect(parsedSrc.searchParams.get('notes')).toContain('Iberia Tech')
    expect(parsedSrc.searchParams.get('notes')).toContain('/100')

    expect(fbq).toHaveBeenCalledTimes(1)
    expect(fbq).toHaveBeenCalledWith('trackCustom', 'VeCalendario', {
      content_name: 'Diagnostico RexiAI',
      value: 28800,
      currency: 'EUR',
    })
  })

  it('AC-030-19: VSL block renders only when VITE_VSL_EMBED_URL is configured as https:', () => {
    seedQualifiedResult()
    render(createElement(Resultado, { vslEmbedUrl: '' }))
    expect(screen.queryByTitle(/Vídeo explicativo/i)).toBeNull()

    cleanup()
    render(createElement(Resultado, { vslEmbedUrl: 'https://player.vimeo.com/video/123456' }))
    const vsl = screen.getByTitle(/Vídeo explicativo/i)
    expect(vsl).toHaveAttribute('src', 'https://player.vimeo.com/video/123456')
  })

  it('AC-030-20: non-qualified result (<20 empleados) hides calendar, skips VeCalendario, explains reason and practical steps', () => {
    seedSmallCompanyResult()
    const fbq = vi.fn()
    ;(window as Window & { fbq?: unknown }).fbq = fbq

    render(createElement(Resultado, { noEncajaWebhookUrl: '' }))

    expect(screen.queryByTitle('Reservar sesión de diagnóstico en Cal.com')).toBeNull()
    expect(fbq).not.toHaveBeenCalled()
    expect(screen.getByText(/<20 empleados/i)).toBeInTheDocument()
    expect(screen.getByText(/Pasos prácticos/i)).toBeInTheDocument()
  })

  it('AC-030-21: non-qualified follow-up form posts to webhook when set and shows confirmation cleanly when unset', async () => {
    seedSmallCompanyResult()
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)

    render(
      createElement(Resultado, { noEncajaWebhookUrl: 'https://n8n.example.com/webhook/noencaja' })
    )
    fireEvent.change(screen.getByLabelText(/Cuéntanos brevemente tu contexto/i), {
      target: { value: 'Somos 18 pero crecemos a 30 este trimestre' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Enviar consulta/i }))

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Hemos recibido tu solicitud/i)
    })
    expect(fetchMock).toHaveBeenCalledTimes(1)

    cleanup()
    const fetchUnset = vi.fn()
    vi.stubGlobal('fetch', fetchUnset)
    render(createElement(Resultado, { noEncajaWebhookUrl: '' }))
    fireEvent.change(screen.getByLabelText(/Cuéntanos brevemente tu contexto/i), {
      target: { value: 'Caso especial' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Enviar consulta/i }))

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/Hemos recibido tu solicitud/i)
    })
    expect(fetchUnset).not.toHaveBeenCalled()

    cleanup()
    const fetchFail = vi.fn().mockResolvedValue({ ok: false, status: 503 })
    vi.stubGlobal('fetch', fetchFail)
    render(createElement(Resultado, { noEncajaWebhookUrl: '/api/quiz-noencaja' }))
    fireEvent.change(screen.getByLabelText(/Cuéntanos brevemente tu contexto/i), {
      target: { value: 'Caso con error de servidor' },
    })
    fireEvent.click(screen.getByRole('button', { name: /Enviar consulta/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/No hemos podido enviar tu consulta/i)
    })
    expect(screen.queryByRole('status')).toBeNull()
    expect(screen.getByRole('link', { name: 'info@rexi-ai.com' })).toHaveAttribute(
      'href',
      expect.stringContaining('mailto:info@rexi-ai.com')
    )
  })
})
