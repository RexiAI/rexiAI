import { LEGAL_ENTITY } from '../content/legalEntity'
import { useI18n } from '../i18n/I18nContext'

export function Footer() {
  const { dict } = useI18n()
  return (
    <footer className="footer">
      <span>RexiAI · {LEGAL_ENTITY.name}</span>
      <span>
        © {new Date().getFullYear()} RexiAI. {dict.footer.rights}.{' '}
        <a href="/privacy" className="footer__link">
          {dict.footer.privacy}
        </a>{' '}
        <a href="/legal" className="footer__link">
          {dict.footer.legalNotice}
        </a>
      </span>
    </footer>
  )
}
