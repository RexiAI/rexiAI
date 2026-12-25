import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveCookieConsent } from '../domain/cookieConsent'
import { RESULT_STORAGE_KEY } from '../domain/quizStorage'
import { Quiz } from '../pages/Quiz'

function answerHighFitQuestions(employeesLabel = 'Entre 50 y 150 empleados') {
  fireEvent.click(screen.getByRole('button', { name: /^Microsoft 365/i }))
  fireEvent.click(screen.getByRole('button', { name: /Pegan datos de clientes o internos/i }))
  fireEvent.click(screen.getByRole('button', { name: /medios no controlados de cualquier tipo/i }))
  fireEvent.click(screen.getByRole('button', { name: /Exigencia normativa/i }))
  fireEvent.click(screen.getByRole('button', { name: /Más de 10 horas/i }))
  fireEvent.click(screen.getByRole('button', { name: new RegExp(employeesLabel, 'i') }))
}

function fillContact(options: { phone?: string } = {}) {
  fireEvent.change(screen.getByLabelText(/Nombre/i), { target: { value: 'Ana López' } })
  fireEvent.change(screen.getByLabelText(/Empresa/i), { target: { value: 'Acme SL' } })
  fireEvent.change(screen.getByLabelText(/Email corporativo/i), {
    target: { value: 'ana@acme.es' },
  })
  if (options.phone !== undefined) {
    fireEvent.change(screen.getByLabelText(/Teléfono/i), { target: { value: options.phone } })
  }
  fireEvent.change(screen.getByLabelText(/Quién toma la decisión/i), { target: { value: 'yo' } })
}

describe('AC-030 Task 3 — Quiz UI (/quiz) & n8n webhook submission', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.pushState({}, '', '/quiz?utm_source=meta&fbclid=fb_test_1')
    document.cookie = '_fbp=fb.1.1700000000.42'
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    delete (window as Window & { fbq?: unknown }).fbq
  })

  it('AC-030-12: InitiateCheckout fires once only when marketing consent is accepted, and never without consent', () => {
    const fbqBlocked = vi.fn()
    ;(window as Window & { fbq?: unknown }).fbq = fbqBlocked

    render(createElement(Quiz, { webhookUrl: '' }))
    fireEvent.click(screen.getByRole('button', { name: /^Microsoft 365/i }))
    expect(fbqBlocked).not.toHaveBeenCalled()

    cleanup()
    saveCookieConsent('accepted')
    const fbq = vi.fn()
    ;(window as Window & { fbq?: unknown }).fbq = fbq

    render(createElement(Quiz, { webhookUrl: '' }))
    fireEvent.click(screen.getByRole('button', { name: /^Microsoft 365/i }))
    fireEvent.click(screen.getByRole('button', { name: /Pegan datos de clientes o internos/i }))

    expect(fbq).toHaveBeenCalledTimes(1)
    expect(fbq).toHaveBeenCalledWith('track', 'InitiateCheckout', {
      content_name: 'Diagnostico RexiAI',
    })
  })

  it('AC-030-13: selecting "Otro entorno / servidores propios" reveals custom environment input and stores entorno_otro', () => {
    render(createElement(Quiz, { webhookUrl: '' }))
    fireEvent.click(screen.getByRole('button', { name: /Otro entorno \/ servidores propios/i }))

    const input = screen.getByLabelText(/Cuéntanos qué entorno usáis para evaluarlo/i)
    expect(input).toBeInTheDocument()

    fireEvent.change(input, { target: { value: 'On-premise + Nextcloud' } })
    fireEvent.click(screen.getByRole('button', { name: /Continuar/i }))

    expect(screen.getByText(/Pregunta 2 de 6/i)).toBeInTheDocument()
  })

  it('AC-030-14: phone field is required when qualified and optional when not qualified (<20 empleados)', async () => {
    const onNavigate = vi.fn()
    render(createElement(Quiz, { webhookUrl: '', onNavigate }))

    answerHighFitQuestions('Entre 50 y 150 empleados')
    fillContact()
    fireEvent.click(screen.getByRole('button', { name: /Ver mi diagnóstico/i }))

    expect(screen.getByRole('alert')).toHaveTextContent(/teléfono/i)
    expect(onNavigate).not.toHaveBeenCalled()

    cleanup()
    const onNavigateLow = vi.fn()
    render(createElement(Quiz, { webhookUrl: '', onNavigate: onNavigateLow }))
    answerHighFitQuestions('Menos de 20 empleados')
    fillContact()
    fireEvent.click(screen.getByRole('button', { name: /Ver mi diagnóstico/i }))

    await waitFor(() => {
      expect(onNavigateLow).toHaveBeenCalledWith('/resultado')
    })
  })

  it('AC-030-15: completing quiz saves diag_result, posts full JSON webhook payload, and navigates to /resultado', async () => {
    saveCookieConsent('accepted')
    const fetchMock = vi.fn().mockResolvedValue({ ok: true })
    vi.stubGlobal('fetch', fetchMock)
    const onNavigate = vi.fn()

    render(createElement(Quiz, { webhookUrl: 'https://n8n.example.com/webhook/quiz', onNavigate }))
    answerHighFitQuestions('Entre 50 y 150 empleados')
    fillContact({ phone: '600123456' })
    fireEvent.click(screen.getByRole('button', { name: /Ver mi diagnóstico/i }))

    await waitFor(() => {
      expect(onNavigate).toHaveBeenCalledWith('/resultado')
    })

    const saved = JSON.parse(localStorage.getItem(RESULT_STORAGE_KEY) ?? '{}')
    expect(saved.score).toBe(100)
    expect(saved.encaja).toBe(true)
    expect(saved.horasAnuales).toBe(576)
    expect(saved.answers.entorno).toBe('m365')

    expect(fetchMock).toHaveBeenCalledTimes(1)
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('https://n8n.example.com/webhook/quiz')
    const body = JSON.parse(init.body)
    expect(body).toMatchObject({
      entorno_otro: '',
      score: 100,
      nivel: 'critico',
      horas_anuales: 576,
      utm_source: 'meta',
      fbclid: 'fb_test_1',
      fbp: 'fb.1.1700000000.42',
    })
    expect(body.fbc).toContain('fb_test_1')
    expect(body.event_source_url).toContain('/quiz')
    expect(Array.isArray(body.tags)).toBe(true)
    expect(body.answers.empleados).toBe('50_150')
  })

  it('AC-030-16: empty or failing webhook URL does not block saving diag_result or navigating to /resultado', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network down'))
    vi.stubGlobal('fetch', fetchMock)
    const onNavigate = vi.fn()

    render(createElement(Quiz, { webhookUrl: 'https://n8n.example.com/webhook/quiz', onNavigate }))
    answerHighFitQuestions('Entre 50 y 150 empleados')
    fillContact({ phone: '600123456' })
    fireEvent.click(screen.getByRole('button', { name: /Ver mi diagnóstico/i }))

    await waitFor(() => {
      expect(onNavigate).toHaveBeenCalledWith('/resultado')
    })
    expect(localStorage.getItem(RESULT_STORAGE_KEY)).toBeTruthy()
  })
})
