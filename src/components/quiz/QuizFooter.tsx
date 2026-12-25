import { LEGAL_ENTITY } from '../../content/legalEntity'

export function QuizFooter() {
  return (
    <footer className="footer quiz-footer">
      <span>RexiAI · {LEGAL_ENTITY.name}</span>
      <span>
        © {new Date().getFullYear()} RexiAI.{' '}
        <a href="/privacidad" className="footer__link">
          Política de privacidad
        </a>{' '}
        <a href="/aviso-legal" className="footer__link">
          Aviso legal
        </a>
      </span>
    </footer>
  )
}
