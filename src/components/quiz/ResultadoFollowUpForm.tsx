import type { FormEvent } from 'react'

import { useI18n } from '../../i18n/I18nContext'
import { RESULT_NOT_QUALIFIED_COPY } from '../../i18n/resultNotQualifiedCopy'

export interface ResultadoFollowUpFormProps {
  nombre: string
  email: string
  mensaje: string
  sending: boolean
  onChangeNombre: (value: string) => void
  onChangeEmail: (value: string) => void
  onChangeMensaje: (value: string) => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}

export function ResultadoFollowUpForm({
  nombre,
  email,
  mensaje,
  sending,
  onChangeNombre,
  onChangeEmail,
  onChangeMensaje,
  onSubmit,
}: ResultadoFollowUpFormProps) {
  const { locale } = useI18n()
  const copy = RESULT_NOT_QUALIFIED_COPY[locale]

  return (
    <form className="quiz-form" onSubmit={onSubmit}>
      <div className="quiz-field">
        <label htmlFor="noencaja-nombre" className="quiz-field__label">
          {copy.nameLabel}
        </label>
        <input
          id="noencaja-nombre"
          type="text"
          className="quiz-input"
          value={nombre}
          onChange={(event) => onChangeNombre(event.target.value)}
          required
        />
      </div>

      <div className="quiz-field">
        <label htmlFor="noencaja-email" className="quiz-field__label">
          {copy.emailLabel}
        </label>
        <input
          id="noencaja-email"
          type="email"
          className="quiz-input"
          value={email}
          onChange={(event) => onChangeEmail(event.target.value)}
          required
        />
      </div>

      <div className="quiz-field">
        <label htmlFor="noencaja-mensaje" className="quiz-field__label">
          {copy.messageLabel}
        </label>
        <textarea
          id="noencaja-mensaje"
          className="quiz-textarea"
          value={mensaje}
          onChange={(event) => onChangeMensaje(event.target.value)}
          placeholder={copy.messagePlaceholder}
          required
        />
      </div>

      <button type="submit" className="quiz-btn quiz-btn--primary" disabled={sending}>
        {sending ? copy.sendingBtn : copy.submitBtn}
      </button>
    </form>
  )
}
