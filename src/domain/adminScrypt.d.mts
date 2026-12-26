export const SCRYPT_KEY_LENGTH: number
export const SCRYPT_PARAMS: { N: number; r: number; p: number; maxmem: number }
export function hashPasswordSync(password: string, salt: string): Buffer
export function hashPassword(password: string, salt: string): Promise<Buffer>
