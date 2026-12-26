import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { submitAdminLogout } from './adminApi'
import { AdsTab } from './AdsTab'
import { CalendarTab } from './CalendarTab'
import { ReservarTab } from './ReservarTab'
import { SummaryTab } from './SummaryTab'
import { nextTabIndex, useAdminAds, type AdminAdsState } from './useAdminAds'

export interface AdminTabDefinition {
  id: string
  label: string
  render: () => ReactNode
}

interface AdminTabsProps {
  username: string
  onLoggedOut: () => void
  initialWeekStart?: string
}

const TAB_IDS = ['calendario', 'reservar', 'anuncios', 'resumen'] as const

function buildTabs(ads: AdminAdsState, initialWeekStart?: string): AdminTabDefinition[] {
  return [
    {
      id: 'calendario',
      label: 'Calendario',
      render: () => <CalendarTab initialWeekStart={initialWeekStart} />,
    },
    { id: 'reservar', label: 'Reservar', render: () => <ReservarTab /> },
    {
      id: 'anuncios',
      label: 'Anuncios Meta',
      render: () => (
        <AdsTab notes={ads.notes} loading={ads.loading} error={ads.error} onChanged={ads.reload} />
      ),
    },
    {
      id: 'resumen',
      label: 'Resumen',
      render: () => <SummaryTab notes={ads.notes} loading={ads.loading} error={ads.error} />,
    },
  ]
}

function TabBar({
  tabs,
  activeIndex,
  onSelect,
}: {
  tabs: readonly AdminTabDefinition[]
  activeIndex: number
  onSelect: (index: number) => void
}) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])
  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = nextTabIndex(event.key, index, tabs.length)
    if (next === null) return
    event.preventDefault()
    onSelect(next)
    tabRefs.current[next]?.focus()
  }
  return (
    <div role="tablist" aria-label="Secciones de administración" className="admin-tablist">
      {tabs.map((tab, index) => (
        <button
          key={tab.id}
          ref={(el) => {
            tabRefs.current[index] = el
          }}
          id={`tab-${tab.id}`}
          type="button"
          role="tab"
          className="admin-tab"
          aria-selected={index === activeIndex}
          aria-controls={`panel-${tab.id}`}
          tabIndex={index === activeIndex ? 0 : -1}
          onClick={() => onSelect(index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

function AdminHeader({ username, onLogout }: { username: string; onLogout: () => void }) {
  return (
    <header className="admin-header">
      <h1 className="admin-title">Panel ({username})</h1>
      <button type="button" className="admin-btn admin-btn--secondary" onClick={onLogout}>
        Cerrar sesión
      </button>
    </header>
  )
}

export function AdminTabs({ username, onLoggedOut, initialWeekStart }: AdminTabsProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const ads = useAdminAds(TAB_IDS[activeIndex] ?? 'calendario')
  const tabs = buildTabs(ads, initialWeekStart)
  const activeTab = tabs[activeIndex] ?? tabs[0]
  const handleLogout = () => void submitAdminLogout().then(onLoggedOut)
  return (
    <main className="admin-page">
      <div className="admin-shell">
        <AdminHeader username={username} onLogout={handleLogout} />
        <TabBar tabs={tabs} activeIndex={activeIndex} onSelect={setActiveIndex} />
        <div id={`panel-${activeTab.id}`} role="tabpanel" aria-labelledby={`tab-${activeTab.id}`}>
          {activeTab.render()}
        </div>
      </div>
    </main>
  )
}
