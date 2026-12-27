import { LEGAL_ENTITY } from '../content/legalEntity'
import { useI18n } from '../i18n/I18nContext'

import { FooterLegalLinks } from './FooterLegalLinks'

export function Footer() {
  const { dict } = useI18n()
  return (
    <footer className="footer">
      <span>RexiAI · {LEGAL_ENTITY.name}</span>
      <span>
        © {new Date().getFullYear()} RexiAI. {dict.footer.rights}. <FooterLegalLinks />
      </span>
    </footer>
  )
}
