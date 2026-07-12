import jwt from 'jsonwebtoken'
import hash from '@adonisjs/core/services/hash'
import env from '#start/env'
import { EMAIL_RESET_TOKEN_EXPIRE_HOURS } from '#services/settings'

/*
| JWT handling, kept wire-compatible with the previous FastAPI backend
| (app/core/security.py): HS256 tokens signed with SECRET_KEY, subject in
| `sub`, expiry in `exp`. Tokens issued by the FastAPI backend therefore
| remain valid across the migration (same SECRET_KEY).
*/

export const ALGORITHM = 'HS256' as const

export function createAccessToken(subject: string, expiresMinutes: number): string {
  return jwt.sign({ sub: String(subject) }, env.get('SECRET_KEY'), {
    algorithm: ALGORITHM,
    expiresIn: `${expiresMinutes}m`,
  })
}

/** Returns the token's `sub` claim, or null when invalid/expired. */
export function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, env.get('SECRET_KEY'), { algorithms: [ALGORITHM] })
    if (typeof payload === 'string' || payload.sub === undefined) {
      return null
    }
    return String(payload.sub)
  } catch {
    return null
  }
}

/** Same claims as the FastAPI backend's generate_password_reset_token. */
export function generatePasswordResetToken(email: string): string {
  return jwt.sign({ sub: email }, env.get('SECRET_KEY'), {
    algorithm: ALGORITHM,
    expiresIn: `${EMAIL_RESET_TOKEN_EXPIRE_HOURS}h`,
    notBefore: 0,
  })
}

export function verifyPasswordResetToken(token: string): string | null {
  return verifyToken(token)
}

export async function getPasswordHash(password: string): Promise<string> {
  return hash.make(password)
}

export async function verifyPassword(plain: string, hashed: string): Promise<boolean> {
  try {
    return await hash.verify(hashed, plain)
  } catch {
    return false
  }
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export function isUuid(value: string): boolean {
  return UUID_RE.test(value)
}
