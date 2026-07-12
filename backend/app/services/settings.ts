import env from '#start/env'

/*
| Central place for the settings that were computed properties or constants
| in the FastAPI backend's app/core/config.py.
*/

export const API_V1_STR = '/api/v1'

/** 60 minutes * 24 hours * 8 days = 8 days */
export const ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 8

export const EMAIL_RESET_TOKEN_EXPIRE_HOURS = env.get('EMAIL_RESET_TOKEN_EXPIRE_HOURS', 48)

export const PROJECT_NAME = env.get('PROJECT_NAME')
export const FRONTEND_HOST = env.get('FRONTEND_HOST', 'http://localhost:5173')
export const ENVIRONMENT = env.get('ENVIRONMENT', 'local')

function parseBool(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined || value === '') return defaultValue
  return ['true', '1', 'yes', 'on'].includes(value.toLowerCase())
}

export const smtp = {
  host: env.get('SMTP_HOST'),
  port: env.get('SMTP_PORT', 587),
  tls: parseBool(env.get('SMTP_TLS'), true),
  ssl: parseBool(env.get('SMTP_SSL'), false),
  user: env.get('SMTP_USER'),
  password: env.get('SMTP_PASSWORD'),
}

export const EMAILS_FROM_EMAIL = env.get('EMAILS_FROM_EMAIL')
export const EMAILS_FROM_NAME = env.get('EMAILS_FROM_NAME') || PROJECT_NAME

export function emailsEnabled(): boolean {
  return Boolean(smtp.host && EMAILS_FROM_EMAIL)
}

export function allCorsOrigins(): string[] {
  const raw = env.get('BACKEND_CORS_ORIGINS', '')
  const origins = raw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
    .map((origin) => origin.replace(/\/$/, ''))
  return [...origins, FRONTEND_HOST]
}
