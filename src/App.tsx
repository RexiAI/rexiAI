import { useEffect, useState } from 'react'

import { CookieConsentBanner } from './components/CookieConsentBanner'
import { captureAttribution } from './domain/quizTracking'
import { I18nProvider } from './i18n/I18nContext'
import { Landing } from './pages/Landing'
import { LegalNotice } from './pages/LegalNotice'
import { Privacy } from './pages/Privacy'
import { Quiz } from './pages/Quiz'
import { Resultado } from './pages/Resultado'
import {
  isLegalNoticePath,
  isPrivacyPath,
  isQuizPath,
  isResultadoPath,
} from './pages/routing'
import './App.css'

export {
  isCancelPath,
  isPrivacyPath,
  isQuizPath,
  isResultadoPath,
  isSuccessPath,
} from './pages/routing'

function renderCurrentRoute() {
  if (isLegalNoticePath()) {
    return <LegalNotice />
  }
  if (isPrivacyPath()) {
    return <Privacy />
  }
  if (isQuizPath()) {
    return <Quiz />
  }
  if (isResultadoPath()) {
    return <Resultado />
  }
  return <Landing />
}

function App() {
  const [, setRouteTick] = useState(0)

  useEffect(() => {
    captureAttribution()
    const onPopState = () => setRouteTick((tick) => tick + 1)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  return (
    <I18nProvider>
      {renderCurrentRoute()}
      <CookieConsentBanner />
    </I18nProvider>
  )
}

export default App
