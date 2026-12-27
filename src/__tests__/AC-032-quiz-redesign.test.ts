import { readFileSync } from 'node:fs'
import path from 'node:path'

import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { I18nProvider } from '../i18n/I18nContext'
import { Quiz } from '../pages/Quiz'
import { isLegalNoticePath, isPrivacyPath, isResultadoPath, isResultPath } from '../pages/routing'

function renderQuiz(locale: 'es' | 'en' = 'es', onNavigate?: (path: string) => void) {
  localStorage.setItem('rexi-locale', locale)
  return render(
    createElement(I18nProvider, null, createElement(Quiz, { webhookUrl: '', onNavigate }))
  )
}

function answerFiveQuestions(employeesRegex = /Entre 50 y 150 empleados/i) {
  fireEvent.click(screen.getByRole('button', { name: /^Microsoft 365/i }))
  fireEvent.click(screen.getByRole('button', { name: /Pegan datos en IA pública/i }))
  fireEvent.click(screen.getByRole('button', { name: /Exigencia normativa/i }))
  fireEvent.click(screen.getByRole('button', { name: /Más de 10 horas/i }))
  fireEvent.click(screen.getByRole('button', { name: employeesRegex }))
}

describe('AC-032-03 — Bilingual /quiz redesign matching automatizado.es light-theme reference', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.pushState({}, '', '/quiz')
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('AC-032-13: /quiz shows LanguageSwitcher, eyebrow pill, two-tone h1, exact subcopy, and h2 question titles', () => {
    const { container } = renderQuiz('es')

    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('type', 'button')
    expect(screen.getByRole('button', { name: 'Español' })).toHaveAttribute('type', 'button')
    expect(container.querySelector('.quiz-eyebrow-pill')).toHaveTextContent(
      'DIAGNÓSTICO GRATUITO DE FUGA DE DATOS Y AUTOMATIZACIÓN'
    )

    const h1 = screen.getByRole('heading', { level: 1 })
    expect(h1).toHaveTextContent(
      'Descubre cuánto dinero estáis perdiendo por fugas de datos y procesos manuales'
    )
    expect(h1.querySelectorAll('span')).toHaveLength(2)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)

    expect(
      screen.getByText(
        '5 preguntas · 1 minuto · te llevas la cifra en pantalla, en euros y con tus propios números'
      )
    ).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      '¿Qué entorno de trabajo usa principalmente tu empresa?'
    )
    expect(document.title).toBe('Diagnóstico DLP y Automatización · RexiAI')
  })

  it('AC-032-14: progress bar shows TU DIAGNOSTICO · Pregunta n de 5 and integer % readout', () => {
    renderQuiz('es')
    const progress = screen.getByRole('progressbar')
    expect(progress).toHaveAttribute('max', '6')

    const expected: Array<[string, string, RegExp]> = [
      ['TU DIAGNÓSTICO · Pregunta 1 de 5', '17%', /^Microsoft 365/i],
      ['TU DIAGNÓSTICO · Pregunta 2 de 5', '33%', /Pegan datos en IA pública/i],
      ['TU DIAGNÓSTICO · Pregunta 3 de 5', '50%', /Exigencia normativa/i],
      ['TU DIAGNÓSTICO · Pregunta 4 de 5', '67%', /Más de 10 horas/i],
      ['TU DIAGNÓSTICO · Pregunta 5 de 5', '83%', /Entre 50 y 150 empleados/i],
    ]
    for (const [label, pct, nextBtn] of expected) {
      expect(screen.getByText(label)).toBeInTheDocument()
      expect(screen.getByText(pct)).toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', { name: nextBtn }))
    }
    expect(screen.getByText('TU DIAGNÓSTICO · Último paso')).toBeInTheDocument()
    expect(screen.getByText('100%')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('value', '6')
  })

  it('AC-032-15: live ES <-> EN switch on /quiz translates everything without losing step or answers', () => {
    renderQuiz('es')
    fireEvent.click(screen.getByRole('button', { name: /^Microsoft 365/i }))
    expect(screen.getByText('TU DIAGNÓSTICO · Pregunta 2 de 5')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(document.title).toBe('DLP & Automation Diagnostic · RexiAI')
    expect(screen.getByText('FREE DATA LEAKAGE & AUTOMATION DIAGNOSTIC')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Discover how much money you are losing to data leaks and manual processes'
    )
    expect(
      screen.getByText(
        '5 questions · 1 minute · get your figure on screen, in euros and with your own numbers'
      )
    ).toBeInTheDocument()
    expect(screen.getByText('YOUR DIAGNOSTIC · Question 2 of 5')).toBeInTheDocument()
    expect(screen.getByText('33%')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(
      'How do internal data leave your control today (public AI, open links, or WhatsApp)?'
    )

    fireEvent.click(screen.getByRole('button', { name: '← Previous question' }))
    expect(screen.getByRole('button', { name: /^Microsoft 365/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    )
  })

  it('AC-032-16: soft-card white-option layout, circular radio indicator, and token compliance', () => {
    const { container } = renderQuiz('es')
    const options = container.querySelectorAll('.quiz-option')
    expect(options).toHaveLength(4)
    options.forEach((opt) => {
      expect(opt.querySelector('.quiz-option__radio')).not.toBeNull()
    })

    const otroBtn = screen.getByRole('button', { name: /Otro entorno \/ servidores propios/i })
    fireEvent.click(otroBtn)
    expect(otroBtn).toHaveAttribute('aria-pressed', 'true')
    expect(otroBtn).toHaveClass('quiz-option--selected')
    expect(screen.getByLabelText(/Cuéntanos qué entorno usáis/i)).toBeInTheDocument()

    const quizCss = readFileSync(path.resolve(process.cwd(), 'src/pages/Quiz.css'), 'utf8')
    const formCss = readFileSync(path.resolve(process.cwd(), 'src/pages/QuizForm.css'), 'utf8')
    expect(quizCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(formCss).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(quizCss).toContain('max-width: 640px')
    expect(quizCss).toContain('min-height: 48px')
    expect(quizCss).toContain('background: var(--color-surface-50)')
    expect(quizCss).toContain('background: var(--color-white)')
  })

  it('AC-032-17: contact step renders single h1, localized fields, Ver mi informe / See my report, and phone gating', async () => {
    const onNavigate = vi.fn()
    const { container } = renderQuiz('es', onNavigate)
    answerFiveQuestions(/Entre 50 y 150 empleados/i)

    expect(container.querySelector('.quiz-header')).toBeNull()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      '¿A dónde te mandamos el informe?'
    )
    expect(screen.getByRole('button', { name: 'Ver mi informe →' })).toBeInTheDocument()
    const rgpdLinks = screen.getAllByRole('link', { name: 'Política de privacidad' })
    expect(rgpdLinks.length).toBeGreaterThanOrEqual(2)
    rgpdLinks.forEach((link) => expect(link).toHaveAttribute('href', '/privacy'))

    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Where should we send your report?'
    )
    expect(screen.getByLabelText('Name *')).toBeInTheDocument()
    expect(screen.getByLabelText('Company (optional)')).toBeInTheDocument()
    expect(screen.getByLabelText('Work email *')).toBeInTheDocument()
    expect(screen.getByLabelText('Phone *')).toBeInTheDocument()
    expect(screen.getByLabelText('International dial code')).toBeInTheDocument()
    expect(screen.getByLabelText('Who decides on security and automation? *')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'See my report →' })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Name *'), { target: { value: 'Ana' } })
    fireEvent.change(screen.getByLabelText('Work email *'), { target: { value: 'ana@acme.es' } })
    fireEvent.change(screen.getByLabelText('Who decides on security and automation? *'), {
      target: { value: 'yo' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'See my report →' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/phone number/i)
    expect(screen.getByLabelText('Phone *')).toHaveAttribute('aria-invalid', 'true')
    expect(onNavigate).not.toHaveBeenCalled()

    // Live ES <-> EN re-translates active validation errors
    fireEvent.click(screen.getByRole('button', { name: 'Español' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/teléfono de contacto/i)
    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(screen.getByRole('alert')).toHaveTextContent(/phone number/i)

    fireEvent.change(screen.getByLabelText('Phone *'), { target: { value: '600123456' } })
    fireEvent.click(screen.getByRole('button', { name: 'See my report →' }))
    await waitFor(() => expect(onNavigate).toHaveBeenCalledWith('/result'))
  })

  it('AC-032-18: canonical English routing preserves legacy aliases for /resultado, /privacidad, and /aviso-legal', () => {
    for (const p of ['/result', '/result/', '/resultado', '/resultado/']) {
      window.history.pushState({}, '', p)
      expect(isResultPath()).toBe(true)
      expect(isResultadoPath()).toBe(true)
    }
    window.history.pushState({}, '', '/privacidad')
    expect(isPrivacyPath()).toBe(true)
    window.history.pushState({}, '', '/aviso-legal')
    expect(isLegalNoticePath()).toBe(true)
    window.history.pushState({}, '', '/')
    expect(isResultPath()).toBe(false)
    expect(isResultadoPath()).toBe(false)
  })
})
