/*
|--------------------------------------------------------------------------
| Environment variables service
|--------------------------------------------------------------------------
|
| All configuration lives in the repo-root .env file (shared with the rest
| of the template, see JDHP-WORKFLOW.md). It is loaded here into process.env
| before Env.create runs, with the same precedence rules as the previous
| FastAPI backend (pydantic-settings):
|
| - a real environment variable always wins over the .env file
| - empty values in the .env file are ignored (env_ignore_empty=True)
|
| An app-local backend/.env (read afterwards by Env.create) is NOT required:
| every Adonis-specific variable has a default below. It can still be created
| to override them.
*/

import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Env } from '@adonisjs/core/env'

function loadEnvFile(fileUrl: URL) {
  const filePath = fileURLToPath(fileUrl)
  if (!fs.existsSync(filePath)) return
  for (const line of fs.readFileSync(filePath, 'utf8').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eq = trimmed.indexOf('=')
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    let value = trimmed.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (value === '') continue
    if (process.env[key] === undefined) process.env[key] = value
  }
}

// Under `node ace test`, .env.test wins over the repo-root .env (it gives the
// test run its own database and port, so the dev database is never touched).
if (process.env.NODE_ENV === 'test') {
  loadEnvFile(new URL('../.env.test', import.meta.url))
}
loadEnvFile(new URL('../../.env', import.meta.url))

/*
| Defaults for the Adonis runtime, so that no local .env file is needed:
| the dev server listens on http://localhost:8000 like the FastAPI backend.
*/
process.env.TZ ??= 'UTC'
process.env.PORT ??= '8000'
process.env.HOST ??= 'localhost'
process.env.LOG_LEVEL ??= 'info'
process.env.NODE_ENV ??= 'development'

const env = await Env.create(new URL('../', import.meta.url), {
  NODE_ENV: Env.schema.enum(['development', 'production', 'test'] as const),
  PORT: Env.schema.number(),
  HOST: Env.schema.string({ format: 'host' }),
  LOG_LEVEL: Env.schema.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']),
  APP_KEY: Env.schema.string.optional(),

  /*
  | Shared settings from the repo-root .env (same names as the FastAPI
  | backend's app/core/config.py).
  */
  ENVIRONMENT: Env.schema.enum.optional(['local', 'staging', 'production'] as const),
  SECRET_KEY: Env.schema.string(),
  PROJECT_NAME: Env.schema.string(),
  SQLITE_DB_PATH: Env.schema.string.optional(),
  FRONTEND_HOST: Env.schema.string.optional(),
  BACKEND_CORS_ORIGINS: Env.schema.string.optional(),
  FIRST_SUPERUSER: Env.schema.string(),
  FIRST_SUPERUSER_PASSWORD: Env.schema.string(),
  SMTP_HOST: Env.schema.string.optional(),
  SMTP_PORT: Env.schema.number.optional(),
  SMTP_TLS: Env.schema.string.optional(),
  SMTP_SSL: Env.schema.string.optional(),
  SMTP_USER: Env.schema.string.optional(),
  SMTP_PASSWORD: Env.schema.string.optional(),
  EMAILS_FROM_EMAIL: Env.schema.string.optional(),
  EMAILS_FROM_NAME: Env.schema.string.optional(),
  EMAIL_RESET_TOKEN_EXPIRE_HOURS: Env.schema.number.optional(),
})

/*
| Same guardrail as the FastAPI backend: refuse default secrets outside of
| the local environment, only warn locally.
*/
for (const [name, value] of [
  ['SECRET_KEY', env.get('SECRET_KEY')],
  ['FIRST_SUPERUSER_PASSWORD', env.get('FIRST_SUPERUSER_PASSWORD')],
] as const) {
  if (value === 'changethis') {
    const message = `The value of ${name} is "changethis", for security, please change it, at least for deployments.`
    if (env.get('ENVIRONMENT', 'local') === 'local') {
      console.warn(`Warning: ${message}`)
    } else {
      throw new Error(message)
    }
  }
}

export default env
