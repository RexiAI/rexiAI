export function envValue(name: string): string | null {
  const raw = process.env[name]
  if (typeof raw !== 'string') {
    return null
  }
  const trimmed = raw.trim()
  return trimmed ? trimmed : null
}

export interface AdminCoreConfig {
  username: string
  passwordHash: string
  passwordSalt: string
  sessionSecret: string
}

/** The four admin-identity vars; null when any is unset or blank (fail closed). */
export function readCoreAdminConfig(): AdminCoreConfig | null {
  const username = envValue('ADMIN_USERNAME')
  const passwordHash = envValue('ADMIN_PASSWORD_HASH')
  const passwordSalt = envValue('ADMIN_PASSWORD_SALT')
  const sessionSecret = envValue('ADMIN_SESSION_SECRET')
  if (!username) return null
  if (!passwordHash) return null
  if (!passwordSalt) return null
  if (!sessionSecret) return null
  return { username, passwordHash, passwordSalt, sessionSecret }
}

export function sessionSecret(): string | null {
  return envValue('ADMIN_SESSION_SECRET')
}
