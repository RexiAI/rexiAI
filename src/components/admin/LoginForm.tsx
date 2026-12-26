import { useState, type FormEvent, type ReactNode } from 'react'

import { submitAdminLogin } from './adminApi'

interface LoginFormProps {
  onSuccess: () => void
}

const GENERIC_LOGIN_ERROR = 'Acceso denegado. Revisa los datos e inténtalo de nuevo.'

interface CredentialFieldProps {
  id: string
  label: string
  type: 'text' | 'password'
  autoComplete: string
  value: string
  onChange: (value: string) => void
}

function CredentialField({ id, label, type, autoComplete, value, onChange }: CredentialFieldProps) {
  return (
    <div className="admin-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        type={type}
        autoComplete={autoComplete}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
      />
    </div>
  )
}

function useLoginSubmit(username: string, password: string, onSuccess: () => void) {
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    const result = await submitAdminLogin(username, password)
    setSubmitting(false)
    if (result.ok) {
      onSuccess()
      return
    }
    setError(GENERIC_LOGIN_ERROR)
  }

  return { error, submitting, submit }
}

function LoginFields({
  username,
  password,
  onUser,
  onPass,
}: {
  username: string
  password: string
  onUser: (v: string) => void
  onPass: (v: string) => void
}) {
  return (
    <>
      <CredentialField
        id="admin-username"
        label="Usuario"
        type="text"
        autoComplete="username"
        value={username}
        onChange={onUser}
      />
      <CredentialField
        id="admin-password"
        label="Contraseña"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={onPass}
      />
    </>
  )
}

function LoginSubmitRow({ error, submitting }: { error: string | null; submitting: boolean }) {
  return (
    <>
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}
      <button type="submit" className="admin-btn" disabled={submitting}>
        {submitting ? 'Entrando…' : 'Iniciar sesión'}
      </button>
    </>
  )
}

function LoginCard({ children }: { children: ReactNode }) {
  return (
    <main className="admin-page">
      <section className="admin-card" aria-labelledby="admin-login-heading">
        <h1 id="admin-login-heading" className="admin-title">
          Panel de administración
        </h1>
        {children}
      </section>
    </main>
  )
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const { error, submitting, submit } = useLoginSubmit(username, password, onSuccess)
  return (
    <LoginCard>
      <form className="admin-form" onSubmit={(e) => void submit(e)}>
        <LoginFields
          username={username}
          password={password}
          onUser={setUsername}
          onPass={setPassword}
        />
        <LoginSubmitRow error={error} submitting={submitting} />
      </form>
    </LoginCard>
  )
}
