import { LEGAL_ENTITY } from '../../content/legalEntity'
import { FooterLegalLinks } from '../FooterLegalLinks'

export function QuizFooter() {
  return (
    <footer className="footer quiz-footer">
      <span>RexiAI · {LEGAL_ENTITY.name}</span>
      <span>
        © {new Date().getFullYear()} RexiAI. <FooterLegalLinks />
      </span>
    </footer>
  )
}
