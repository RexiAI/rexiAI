import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { createElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { CalendarTab } from '../components/admin/CalendarTab'
import { ReservarTab } from '../components/admin/ReservarTab'

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('AC-031 Task 7b & 7c — Calendar and Reservar tabs', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('AC-031-40: week view lists Tuesday booking in Europe/Madrid time', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonResponse(200, [
        {
          id: 'b-1',
          title: 'Auditoría IA – Ana López',
          start: '2027-01-05T09:00:00.000Z', // 10:00 Europe/Madrid (CET = UTC+1)
          end: '2027-01-05T09:30:00.000Z',
          attendeeName: 'Ana López',
          attendeeEmail: 'ana@example.com',
          status: 'ACCEPTED',
        },
      ])
    )

    const { container } = render(createElement(CalendarTab, { initialWeekStart: '2027-01-04' }))

    expect(await screen.findByText('10:00 Auditoría IA – Ana López')).toBeTruthy()
    const tuesdayCol = container.querySelector('[data-day="2027-01-05"]')
    expect(tuesdayCol?.textContent).toContain('10:00 Auditoría IA – Ana López')
  })

  it('AC-031-41: empty week shows Sin reservas esta semana and error shows alert', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(jsonResponse(200, []))
      .mockResolvedValueOnce(jsonResponse(502, { error: { code: 'CALENDAR_UPSTREAM_ERROR' } }))

    render(createElement(CalendarTab, { initialWeekStart: '2027-01-04' }))

    expect(await screen.findByText('Sin reservas esta semana')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    expect(await screen.findByRole('alert')).toBeTruthy()
  })

  it('AC-031-42: Reservar tab renders sandboxed iframe with embed=true on configured https origin', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      jsonResponse(200, { calendarUrl: 'https://cal.example.com/dani/30min' })
    )

    render(createElement(ReservarTab))

    const iframe = (await screen.findByTitle('Reservar cal.diy')) as HTMLIFrameElement
    expect(iframe.src).toBe('https://cal.example.com/dani/30min?embed=true')
    expect(iframe.getAttribute('sandbox')).toBeTruthy()
  })
})
