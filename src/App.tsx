import { useEffect, useState } from 'react'

import { CookieConsentBanner } from './components/CookieConsentBanner'
import { captureAttribution } from './domain/quizTracking'
import { I18nProvider } from './i18n/I18nContext'
import { Landing } from './pages/Landing'
import { LegalNotice } from './pages/LegalNotice'
import { Login } from './pages/Login'
import { Privacy } from './pages/Privacy'
import { isLegalNoticePath, isLoginPath, isPrivacyPath } from './pages/routing'
import './App.css'

export {
  isCancelPath,
  isLoginPath,
  isPrivacyPath,
  isQuizPath,
  isResultadoPath,
  isSuccessPath,
} from './pages/routing'

function renderCurrentRoute() {
  if (isLoginPath()) {
    return <Login />
  }
  if (isLegalNoticePath()) {
    return <LegalNotice />
  }
  if (isPrivacyPath()) {
    return <Privacy />
  }
  return <Landing />
}

function App() {
  const [, setRouteTick] = useState(0)
  const loginRoute = isLoginPath()

  useEffect(() => {
    if (!loginRoute) {
      captureAttribution()
    }
    const onPopState = () => setRouteTick((tick) => tick + 1)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [loginRoute])

  return (
    <I18nProvider>
      {renderCurrentRoute()}
      {!loginRoute && <CookieConsentBanner />}
    </I18nProvider>
  )
}

export default App
