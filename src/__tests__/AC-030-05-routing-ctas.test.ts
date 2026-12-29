import { cleanup, render, screen } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import App from '../App'
import { evaluateQuiz, type QuizAnswers } from '../domain/quizScoring'
import { buildStoredQuizResult, saveQuizResult } from '../domain/quizStorage'
import { isQuizPath, isResultadoPath, isResultPath } from '../pages/routing'

const VALID_ANSWERS: QuizAnswers = {
  entorno: 'm365',
  ia_confidencial: 'sin_controles',
  normativa_brechas: 'exigencia_normativa',
  horas_manuales: 'mas_10h',
  empleados: '50_150',
}

describe('AC-030 Task 5 — SPA routing, landing CTAs & BookingWidget retirement', () => {
  beforeEach(() => {
    localStorage.clear()
    window.history.pushState({}, '', '/')
  })

  afterEach(() => {
    cleanup()
    window.history.pushState({}, '', '/')
  })

  it('AC-030-22: isQuizPath, isResultPath, and isResultadoPath recognize canonical and legacy routes with trailing slashes', () => {
    window.history.pushState({}, '', '/quiz')
    expect(isQuizPath()).toBe(true)
    expect(isResultPath()).toBe(false)
    expect(isResultadoPath()).toBe(false)

    window.history.pushState({}, '', '/quiz/')
    expect(isQuizPath()).toBe(true)

    for (const route of ['/result', '/result/', '/resultado', '/resultado/']) {
      window.history.pushState({}, '', route)
      expect(isResultPath()).toBe(true)
      expect(isResultadoPath()).toBe(true)
      expect(isQuizPath()).toBe(false)
    }

    window.history.pushState({}, '', '/')
    expect(isQuizPath()).toBe(false)
    expect(isResultPath()).toBe(false)
    expect(isResultadoPath()).toBe(false)
  })

  it('AC-030-23: App no longer renders the retired funnel at /quiz or /resultado', () => {
    window.history.pushState({}, '', '/quiz')
    const quizRender = render(createElement(App))
    expect(screen.queryByText(/Pregunta 1 de 5/i)).not.toBeInTheDocument()
    expect(quizRender.container.querySelector('a.hero-cta--primary')).toBeTruthy()

    cleanup()
    const evaluation = evaluateQuiz(VALID_ANSWERS, 'yo')
    saveQuizResult(
      buildStoredQuizResult(evaluation, VALID_ANSWERS, 'yo', {
        nombre: 'Marta',
        empresa: 'Norte SA',
        email: 'marta@norte.es',
        telefono: '+34 611222333',
      })
    )
    window.history.pushState({}, '', '/result')
    render(createElement(App))
    expect(screen.queryByText(/Las 4 áreas de exposición evaluadas/i)).not.toBeInTheDocument()

    cleanup()
    window.history.pushState({}, '', '/resultado')
    render(createElement(App))
    expect(screen.queryByText(/Las 4 áreas de exposición evaluadas/i)).not.toBeInTheDocument()
  })

  it('AC-030-24: landing Hero, NavLinks, and Pricing CTAs point to /quiz instead of #booking', () => {
    const { container } = render(createElement(App))
    expect(container.querySelector('a.hero-cta--primary')?.getAttribute('href')).toBe('/quiz')
    expect(container.querySelector('nav a[href="/quiz"]')).toBeTruthy()
    const pricingCtas = Array.from(container.querySelectorAll('a.pricing__cta'))
    expect(pricingCtas.length).toBeGreaterThanOrEqual(2)
    for (const cta of pricingCtas) {
      expect(cta.getAttribute('href')).toBe('/quiz')
    }
  })

  it('AC-030-25: BookingSection retires BookingWidget and provides links to /quiz and Cal.com', () => {
    const { container } = render(createElement(App))
    const bookingSection = container.querySelector('#booking')
    expect(bookingSection).toBeTruthy()
    expect(bookingSection?.querySelector('.booking-widget')).toBeNull()
    expect(bookingSection?.querySelector('a[href="/quiz"]')).toBeTruthy()
    expect(
      bookingSection?.querySelector('a[href="https://cal.com/daniel-bueno-pacheco"]')
    ).toBeTruthy()
  })

  it('BookingSection Cal.com CTA link is configurable via VITE_CALENDAR_DIRECT_URL', () => {
    vi.stubEnv('VITE_CALENDAR_DIRECT_URL', 'https://cal.com/otro-perfil/30min')
    try {
      const { container } = render(createElement(App))
      expect(
        container.querySelector('#booking a[href="https://cal.com/otro-perfil/30min"]')
      ).toBeTruthy()
    } finally {
      vi.unstubAllEnvs()
    }
  })
})
