# CLAUDE.md

## Project overview

A full-stack template: AdonisJS 6 (TypeScript) + Lucid backend, React + TypeScript (Vite)
frontend, SQLite. The backend is a port of the original FastAPI backend with an **identical
API contract** (same `/api/v1` routes, same response/error shapes, same JWTs); the frontend
consumes it through a generated OpenAPI client (`frontend/src/client`), whose schema of
record is `backend/openapi.json`.

This is a template repo, not a finished product. It is meant to be forked and modified for
your own project. The backend is a minimal API with a few example resources (users, items)
and a login flow; the frontend is a React SPA that consumes the backend's API.

The repo still contains files from the upstream template's official docker-compose/Traefik
workflow (compose*.yml, deployment.md, root pyproject.toml...); they are NOT used by this
fork's dev workflow and are not maintained since the backend rewrite.

## Dev environment (this devcontainer)

This repo runs inside a devcontainer with backend and frontend already wired up (no Docker
Compose needed inside it); the database is a plain SQLite file. **Use the `run` skill** for
how to launch/stop servers, ports, database connection details, and how to verify a change
end-to-end — don't rediscover this manually.

Quick reference:
- Backend: `cd backend && npm run dev` → `http://localhost:8000`, Swagger docs at `/docs`
- Frontend: `cd frontend && npm run dev` → `http://localhost:5173`. The Vite dev server
  proxies `/api` to the backend (`server.proxy` in `vite.config.ts`); `VITE_API_URL` is
  empty in `frontend/.env` so the browser calls its own origin — the app works whatever
  local port VS Code forwards it to (see `NETWORK_TROUBLSHOOTING.md`).
- Database: SQLite file `backend/app.db` (`SQLITE_DB_PATH` in the repo-root `.env`); no
  server to start. Init/reset: `npm run db:init` / `npm run db:reset` (repo-root scripts).
  Interactive SQL: `sqlite3 backend/app.db`
- Both dev servers hot-reload; there's normally no need to restart them after an edit.
- Backend tests: `cd backend && npm test` (Japa; uses its own `test.db`, safe to run anytime).

## Architecture

### Backend (`backend/`)

AdonisJS 6 app. The API contract intentionally mirrors the old FastAPI backend — when
changing it, keep `backend/openapi.json` (served at `/api/v1/openapi.json`, source for
regenerating the frontend client) in sync.

- `start/routes.ts` — every route, under `/api/v1`: `login`, `users`, `items`, `utils`,
  plus `private` (only when `ENVIRONMENT == "local"` — test-only endpoints used by the e2e
  suite), `/api/v1/openapi.json` and `/docs` (Swagger UI).
- `start/env.ts` — loads the **repo-root `.env`** (single source of application config,
  same precedence rules as pydantic-settings: real env vars win, empty values ignored),
  then validates the schema. The committed `backend/.env` only holds runtime params
  (PORT=8000, TZ, LOG_LEVEL...); `backend/.env.test` gives the test run its own database.
- `app/controllers/` — one controller per resource; thin handlers, same status codes and
  `detail` messages as the FastAPI routes they replace.
- `app/middleware/auth_middleware.ts` — JWT bearer auth (port of `get_current_user` /
  `get_current_active_superuser`): 401 missing token, 403 invalid token or not-superuser,
  401 user-deleted (makes the frontend drop its stored token and self-recover to /login),
  400 inactive. Sets `ctx.currentUser`.
- `app/models/` — Lucid models `User`/`Item`: singular table names (`user`, `item`), TEXT
  UUID primary keys assigned in `beforeCreate`, `created_at` stored as ISO-8601 UTC string
  (lexicographic order == chronological), booleans stored as 0/1 (`consume`/`prepare`),
  `toPublic()` returns the API's `UserPublic`/`ItemPublic` shape (snake_case).
- `app/validators/validators.ts` — VineJS schemas mirroring the pydantic constraints
  (email max 255, password 8–128, title 1–255...).
- `app/exceptions/` — `HttpException(status, detail)` (FastAPI's HTTPException equivalent);
  `handler.ts` renders `{detail: string}` errors, 422 `{detail: [{loc, msg, type}]}` for
  validation, 404 `{detail: "Not Found"}` for unknown routes — the frontend's `handleError`
  reads `err.body.detail`.
- `app/services/security.ts` — JWT HS256 signed with `SECRET_KEY` (**wire-compatible with
  the old FastAPI tokens**: same claims, same secret), password hashing (Adonis scrypt),
  reset-password tokens.
- `app/services/settings.ts` — constants/computed settings ported from the old `config.py`
  (`ACCESS_TOKEN_EXPIRE_MINUTES` = 8 days, `emailsEnabled()`, CORS origins...).
- `app/services/mailer.ts` — nodemailer + the same HTML templates
  (`resources/email-templates/build/*.html`, compiled from the MJML sources in `src/`;
  edit `src`, export via the MJML VS Code extension, commit `build`). Like the old
  `emails` library, SMTP send failures are logged, not raised.
- `database/migrations/` — schema (replaces Alembic; nothing creates tables at startup).
  After changing a model, add a new migration file and run `node ace migration:run`.
  `database/seeders/` — first superuser (replaces `initial_data.py`).
- `config/database.ts` — better-sqlite3 connection on `SQLITE_DB_PATH` (resolved against
  `backend/`), `PRAGMA journal_mode=WAL` + `PRAGMA foreign_keys=ON` per connection.
- `tests/functional/` — Japa port of the old pytest suite (`npm test`); runs on its own
  `test.db` + port 8001, so it never touches the dev database or a running dev server.

### Frontend (`frontend/src/`)

- `routes/` — TanStack Router file-based routes; `routeTree.gen.ts` is generated, don't edit it. `_layout.tsx` and `routes/_layout/*` are the authenticated shell (admin, items, settings, index); `login.tsx`, `signup.tsx`, `recover-password.tsx`, `reset-password.tsx` are unauthenticated.
- `client/` — generated OpenAPI SDK (axios-based, `asClass: true` service classes). Regenerate with `npm run generate-client` (reads `frontend/openapi.json`; keep it in sync with `backend/openapi.json`), don't hand-edit.
- `main.tsx` — wires `OpenAPI.BASE`/`OpenAPI.TOKEN` (JWT from `localStorage`), a TanStack Query client that redirects to `/login` on 401/403, `ThemeProvider` (dark default), TanStack Router.
- `components/ui/` — shadcn/ui primitives (excluded from Biome linting — treat as vendored).
- `components/{Admin,Items,UserSettings,Sidebar,Common,Pending}/` — feature components.
- `hooks/` — custom hooks.
- Styling: Tailwind CSS v4 (via `@tailwindcss/vite`), `cn()`-style class merging (`clsx`/`tailwind-merge`).

### Auth flow

OAuth2 password flow: `POST /api/v1/login/access-token` (form-encoded username/password)
returns `{access_token, token_type}` — an HS256 JWT stored in `localStorage` on the
frontend and sent as a bearer token. `AuthMiddleware` (backend) decodes and validates it
per-request.
