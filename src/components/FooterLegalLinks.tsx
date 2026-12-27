import { clearCookieConsent } from '../domain/cookieConsent'
import { useI18n } from '../i18n/I18nContext'

export function FooterLegalLinks() {
  const { dict } = useI18n()
  return (
    <>
      <a href="/privacy" className="footer__link">
        {dict.footer.privacy}
      </a>{' '}
      <a href="/legal" className="footer__link">
        {dict.footer.legalNotice}
      </a>{' '}
      <button type="button" className="footer__link footer__link--btn" onClick={clearCookieConsent}>
        {dict.footer.cookiePreferences}
      </button>
    </>
  )
}
