import { defineConfig } from '@adonisjs/cors'
import { allCorsOrigins } from '#services/settings'

/**
 * Same CORS policy as the FastAPI backend (app/main.py): the allowed origins
 * are BACKEND_CORS_ORIGINS + FRONTEND_HOST from the repo-root .env, with all
 * methods and headers allowed, and credentials enabled.
 */
const corsConfig = defineConfig({
  enabled: true,
  origin: allCorsOrigins(),
  methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  headers: true,
  exposeHeaders: [],
  credentials: true,
  maxAge: 90,
})

export default corsConfig
