import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createElement, useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useNoEncajaFollowUp } from '../components/quiz/useNoEncajaFollowUp'
import { createIdempotencyKey } from '../domain/idempotencyKey'
import { evaluateQuiz, type QuizAnswers } from '../domain/quizScoring'
import { buildStoredQuizResult } from '../domain/quizStorage'
import { postWebhook } from '../domain/quizWebhook'
import { persistAndDispatchQuiz } from '../pages/quizSubmission'
import { usePendingIdempotencyKey } from '../pages/usePendingIdempotencyKey'

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

const ANSWERS: QuizAnswers = {
  entorno: 'm365',
  ia_confidencial: 'sin_controles',
  normativa_brechas: 'exigencia_normativa',
  horas_manuales: 'mas_10h',
  empleados: '50_150',
}

const CONTACT = {
  nombre: 'Ana',
  empresa: 'Acme SL',
  email: 'ana@acme.es',
  phonePrefix: '+34',
  phoneNumber: '600123456',
  rol: 'yo' as const,
}

function deterministicCrypto(): void {
  let n = 0
  const randomUUID = vi.fn(() => {
    n += 1
    return `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
  })
  vi.stubGlobal('crypto', { randomUUID })
}

function headerOf(fetchMock: ReturnType<typeof vi.fn>, callIndex = 0): Record<string, string> {
  const init = fetchMock.mock.calls[callIndex][1] as { headers: Record<string, string> }
  return init.headers
}

function quizDispatch(key?: string) {
  return persistAndDispatchQuiz({
    answers: ANSWERS,
    rol: 'yo',
    entornoOtro: '',
    contact: CONTACT,
    webhookUrl: 'https://hook.example/quiz-submit',
    idempotencyKey: key,
  })
}

function KeyHarness() {
  const keys = usePendingIdempotencyKey()
  const [lastKey, setLastKey] = useState('')
  return createElement(
    'div',
    null,
    createElement(
      'button',
      { type: 'button', onClick: () => setLastKey(keys.keyForAttempt()) },
      'attempt'
    ),
    createElement('button', { type: 'button', onClick: () => keys.settle(false) }, 'fail'),
    createElement('button', { type: 'button', onClick: () => keys.settle(true) }, 'succeed'),
    createElement('span', { 'data-testid': 'last-key' }, lastKey)
  )
}

const NOENCAJA_ANSWERS: QuizAnswers = {
  ...ANSWERS,
  empleados: 'menos_20',
}

function followUpResult() {
  return buildStoredQuizResult(evaluateQuiz(NOENCAJA_ANSWERS, 'yo'), NOENCAJA_ANSWERS, 'yo', {
    nombre: 'Lucía',
    empresa: 'Micro',
    email: 'lucia@micro.es',
    telefono: '',
  })
}

function FollowUpHarness({ url }: { url: string }) {
  const { submitted, formProps } = useNoEncajaFollowUp(followUpResult(), url)
  return createElement(
    'form',
    { onSubmit: formProps.onSubmit, 'data-testid': 'follow-form' },
    createElement('button', { type: 'submit' }, 'send'),
    createElement('span', { 'data-testid': 'state' }, submitted ? 'sent' : 'pending')
  )
}

describe('AC-034 Task 4 — frontend idempotency key for quiz and follow-up submissions', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('AC-034-19: createIdempotencyKey returns a UUID v4 with randomUUID and fallback', () => {
    const direct = '11111111-1111-4111-8111-111111111111'
    vi.stubGlobal('crypto', { randomUUID: () => direct })
    expect(createIdempotencyKey()).toBe(direct)

    vi.stubGlobal('crypto', {
      getRandomValues: (bytes: Uint8Array) => {
        bytes.forEach((_, index) => {
          bytes[index] = index
        })
        return bytes
      },
    })
    const fallback = createIdempotencyKey()
    expect(fallback).toMatch(UUID_V4_RE)
    expect(fallback).not.toContain('@')
    expect(createIdempotencyKey()).toBe(fallback)
  })

  it('AC-034-20: postWebhook sends Idempotency-Key, accepts 202 and keeps old callers working', async () => {
    const withKey = vi.fn().mockResolvedValue({ ok: false, status: 202 })
    await expect(
      postWebhook(
        'https://hook.example/quiz',
        { a: 1 },
        { fetchImpl: withKey, idempotencyKey: 'K' }
      )
    ).resolves.toBe(true)
    const [url, init] = withKey.mock.calls[0]
    expect(url).toBe('https://hook.example/quiz')
    expect(init.method).toBe('POST')
    expect(init.headers).toEqual({
      'Content-Type': 'application/json',
      'Idempotency-Key': 'K',
    })

    const withoutKey = vi.fn().mockResolvedValue({ ok: true, status: 200 })
    await expect(
      postWebhook('https://hook.example/quiz', { a: 1 }, { fetchImpl: withoutKey })
    ).resolves.toBe(true)
    expect(headerOf(withoutKey)).toEqual({ 'Content-Type': 'application/json' })
  })

  it('AC-034-21: persistAndDispatchQuiz generates one key per attempt and sends it', async () => {
    deterministicCrypto()
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 202 })
    vi.stubGlobal('fetch', fetchMock)

    await quizDispatch()

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(headerOf(fetchMock)['Idempotency-Key']).toBe('00000000-0000-4000-8000-000000000001')

    await quizDispatch('22222222-2222-4222-8222-222222222222')
    expect(headerOf(fetchMock, 1)['Idempotency-Key']).toBe('22222222-2222-4222-8222-222222222222')
  })

  it('AC-034-22: retry reuses the pending key and a new attempt after success gets a new key', async () => {
    deterministicCrypto()
    const failing = vi.fn().mockResolvedValue({ ok: false, status: 500 })
    vi.stubGlobal('fetch', failing)
    await expect(quizDispatch()).resolves.toBe(false)

    render(createElement(KeyHarness))
    fireEvent.click(screen.getByText('attempt'))
    const first = screen.getByTestId('last-key').textContent
    expect(first).toMatch(UUID_V4_RE)
    fireEvent.click(screen.getByText('fail'))
    fireEvent.click(screen.getByText('attempt'))
    expect(screen.getByTestId('last-key').textContent).toBe(first)
    fireEvent.click(screen.getByText('succeed'))
    fireEvent.click(screen.getByText('attempt'))
    expect(screen.getByTestId('last-key').textContent).not.toBe(first)
  })

  it('AC-034-23: no-encaja follow-up sends and reuses its key across retries', async () => {
    deterministicCrypto()
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: false, status: 500 })
      .mockResolvedValue({ ok: true, status: 202 })
    vi.stubGlobal('fetch', fetchMock)
    render(createElement(FollowUpHarness, { url: 'https://hook.example/noencaja' }))

    fireEvent.submit(screen.getByTestId('follow-form'))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1))
    fireEvent.submit(screen.getByTestId('follow-form'))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(headerOf(fetchMock, 0)['Idempotency-Key']).toMatch(UUID_V4_RE)
    expect(headerOf(fetchMock, 1)['Idempotency-Key']).toBe(
      headerOf(fetchMock, 0)['Idempotency-Key']
    )

    await waitFor(() => expect(screen.getByTestId('state').textContent).toBe('sent'))
    fireEvent.submit(screen.getByTestId('follow-form'))
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(3))
    expect(headerOf(fetchMock, 2)['Idempotency-Key']).not.toBe(
      headerOf(fetchMock, 0)['Idempotency-Key']
    )
  })
})
