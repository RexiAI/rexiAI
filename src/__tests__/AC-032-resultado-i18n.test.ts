import { readFileSync } from 'node:fs'
import path from 'node:path'

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { saveCookieConsent } from '../domain/cookieConsent'
import { formatEuroAmount } from '../domain/quizFormat'
import { evaluateQuiz, type QuizAnswers } from '../domain/quizScoring'
import { buildStoredQuizResult, saveQuizResult } from '../domain/quizStorage'
import { I18nProvider } from '../i18n/I18nContext'
import { Resultado } from '../pages/Resultado'

const QUALIFIED_ANSWERS: QuizAnswers = {
  entorno: 'm365',
  ia_confidencial: 'sin_controles',
  normativa_brechas: 'exigencia_normativa',
  horas_manuales: 'mas_10h',
  empleados: '50_150',
}

function seedResult(answers: QuizAnswers, nombre = 'Carlos') {
  const evaluation = evaluateQuiz(answers, 'yo')
  saveQuizResult(
    buildStoredQuizResult(evaluation, answers, 'yo', {
      nombre,
      empresa: 'Iberia Tech',
      email: 'carlos@iberia.es',
      telefono: '+34 600111222',
    })
  )
}

function renderResultado(locale: 'es' | 'en' = 'es') {
  localStorage.setItem('rexi-locale', locale)
  return render(
    createElement(
      I18nProvider,
      null,
      createElement(Resultado, { vslEmbedUrl: '', noEncajaWebhookUrl: '' })
    )
  )
}

describe('AC-032-04 — Euro cost helper & fully bilingual /result', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.pushState({}, '', '/result')
  })

  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
    delete (window as Window & { fbq?: unknown }).fbq
  })

  it('AC-032-19: formatEuroAmount formats zero, 4-digit, and 5-digit euro amounts in Spanish style', () => {
    expect(formatEuroAmount(0)).toMatch(/^0[\s\u00a0]€$/)
    expect(formatEuroAmount(4800)).toMatch(/^4\.800[\s\u00a0]€$/)
    expect(formatEuroAmount(28800)).toMatch(/^28\.800[\s\u00a0]€$/)
  })

  it('AC-032-20: qualified /result displays 28.800 €, 576, 72, 100/100, and 4 categories in ES', () => {
    seedResult(QUALIFIED_ANSWERS)
    const { container } = renderResultado('es')

    expect(screen.getByRole('button', { name: 'English' })).toBeInTheDocument()
    expect(document.title).toBe('Resultado de tu diagnóstico · RexiAI')

    const metrics = container.querySelectorAll('.resultado-metric')
    expect(metrics).toHaveLength(4)
    expect(metrics[0]).toHaveClass('resultado-metric--highlight')
    expect(metrics[0]).toHaveTextContent('28.800 €')
    expect(metrics[0]).toHaveTextContent('~12 h/sem × 48 semanas × 50 €/h')
    expect(metrics[1]).toHaveTextContent('576')
    expect(metrics[2]).toHaveTextContent('72')
    expect(metrics[3]).toHaveTextContent('100/100')

    expect(screen.getByText('Entorno corporativo')).toBeInTheDocument()
    expect(screen.getByText('Fuga en IA y canales externos')).toBeInTheDocument()
    expect(screen.getByText('Cumplimiento y brechas')).toBeInTheDocument()
    expect(screen.getByText('Carga manual y escala')).toBeInTheDocument()

    const css = readFileSync(path.resolve(process.cwd(), 'src/pages/Resultado.css'), 'utf8')
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
  })

  it('AC-032-21: live ES <-> EN switch on qualified /result re-renders report without retaking quiz', () => {
    seedResult(QUALIFIED_ANSWERS)
    renderResultado('es')

    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(document.title).toBe('Your diagnostic result · RexiAI')
    expect(screen.getByText('Critical risk · 100/100')).toBeInTheDocument()
    expect(
      screen.getByText('estimated annual cost of manual tasks (~12 h/week × 48 weeks × 50 €/h)')
    ).toBeInTheDocument()
    expect(
      screen.getByText('manual hours lost per year (~12 h/week × 48 weeks)')
    ).toBeInTheDocument()
    expect(screen.getByText('equivalent working days')).toBeInTheDocument()
    expect(screen.getByText('exposure score')).toBeInTheDocument()
    expect(screen.getByText('Corporate environment')).toBeInTheDocument()
    expect(screen.getByText('AI & external channel leakage')).toBeInTheDocument()
    expect(screen.getByText('Compliance & breaches')).toBeInTheDocument()
    expect(screen.getByText('Manual load & scale')).toBeInTheDocument()
    expect(
      screen.getByText('Free · 30 min · DLP diagnostic (read-only, CISSP auditor)')
    ).toBeInTheDocument()
    expect(screen.getByTitle('Book diagnostic session on Cal.com')).toBeInTheDocument()
  })

  it('AC-032-22: non-default weekly hours compute dynamic label copy in ES and EN', () => {
    seedResult({ ...QUALIFIED_ANSWERS, horas_manuales: 'entre_5_10h' })
    renderResultado('es')

    expect(screen.getByText('18.000 €')).toBeInTheDocument()
    expect(screen.getByText(/~7,5 h\/sem × 48 semanas × 50 €\/h/)).toBeInTheDocument()
    expect(screen.getByText('360')).toBeInTheDocument()
    expect(screen.getByText('45')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(screen.getByText(/~7\.5 h\/week × 48 weeks × 50 €\/h/)).toBeInTheDocument()
  })

  it('AC-032-23: ResultadoNotQualified and ResultadoFollowUpForm render fully in ES and EN while Cal.com & VeCalendario remain gated', () => {
    saveCookieConsent('accepted')
    const fbq = vi.fn()
    ;(window as Window & { fbq?: unknown }).fbq = fbq
    seedResult(QUALIFIED_ANSWERS)
    renderResultado('es')

    expect(screen.getByTitle('Reservar sesión de diagnóstico en Cal.com')).toBeInTheDocument()
    expect(fbq).toHaveBeenCalledTimes(1)
    expect(fbq).toHaveBeenCalledWith('trackCustom', 'VeCalendario', {
      content_name: 'Diagnostico RexiAI',
      value: 28800,
      currency: 'EUR',
    })

    cleanup()
    seedResult({ ...QUALIFIED_ANSWERS, empleados: 'menos_20' }, 'Lucía')
    renderResultado('es')

    expect(screen.queryByTitle('Reservar sesión de diagnóstico en Cal.com')).toBeNull()
    expect(screen.getByText(/<20 empleados/)).toBeInTheDocument()
    expect(screen.getByText(/Pasos prácticos/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'English' }))
    expect(screen.getByText(/<20 employees/)).toBeInTheDocument()
    expect(screen.getByText('Practical steps you can apply today')).toBeInTheDocument()
    expect(screen.getByText('Still want us to take a look?')).toBeInTheDocument()
    expect(screen.getByLabelText('Tell us briefly about your context')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send inquiry' })).toBeInTheDocument()
  })
})
