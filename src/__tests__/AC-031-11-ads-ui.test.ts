import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AdsTab } from '../components/admin/AdsTab'
import type { AdNote } from '../domain/adTypes'

const SAMPLE_NOTE: AdNote = {
  id: '00000000-0000-4000-8000-000000000001',
  campaign_name: 'Auditoría IA – Madrid',
  objective: 'LEADS',
  start_date: '2027-01-10',
  end_date: '2027-01-20',
  audience: '30–55 años, Madrid +25 km, interés Pequeñas empresas',
  placements: 'Facebook + Instagram feed',
  budget_daily_cents: 1000,
  spend_cents: 31000,
  impressions: 42000,
  clicks: 610,
  leads: 18,
  creative: 'Vídeo 15 s testimonio',
  learnings: 'Buen CTR en vídeo corto',
  created_at: '2027-01-10T00:00:00.000Z',
  updated_at: '2027-01-10T00:00:00.000Z',
}

describe('AC-031 Task 11b — Anuncios Meta tab', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('AC-031-61: empty state shows copy and Nueva nota button with real-life placeholders', () => {
    render(createElement(AdsTab, { notes: [], onChanged: vi.fn() }))

    expect(screen.getByText(/Aún no hay anuncios/i)).toBeTruthy()
    const newBtn = screen.getByRole('button', { name: 'Nueva nota' })
    expect(newBtn).toBeTruthy()

    fireEvent.click(newBtn)
    expect(screen.getByPlaceholderText('Auditoría IA – Madrid')).toBeTruthy()
    expect(screen.getByPlaceholderText('Facebook + Instagram feed')).toBeTruthy()
    expect(screen.getByPlaceholderText('Vídeo 15 s testimonio')).toBeTruthy()
  })

  it('AC-031-62: cancelling delete confirmation sends no DELETE request', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch')
    render(createElement(AdsTab, { notes: [SAMPLE_NOTE], onChanged: vi.fn() }))

    fireEvent.click(screen.getByRole('button', { name: 'Eliminar' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(fetchSpy).not.toHaveBeenCalled()
  })
})
