import { LanguageSwitcher } from './LanguageSwitcher'

interface LegalPageNavProps {
  showLanguageSwitcher?: boolean
}

export function LegalPageNav({ showLanguageSwitcher = true }: LegalPageNavProps = {}) {
  return (
    <nav className="nav">
      <div className="nav-links">
        <a href="/" className="nav-brand">
          <img className="nav-brand__logo" src="/logo.png" alt="" />
          RexiAI
        </a>
      </div>
      {showLanguageSwitcher && <LanguageSwitcher />}
    </nav>
  )
}
