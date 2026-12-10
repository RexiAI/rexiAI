import { LanguageSwitcher } from './LanguageSwitcher'

export function LegalPageNav() {
  return (
    <nav className="nav">
      <div className="nav-links">
        <a href="/" className="nav-brand">
          <img className="nav-brand__logo" src="/logo.png" alt="" />
          RexiAI
        </a>
      </div>
      <LanguageSwitcher />
    </nav>
  )
}
