# CLAUDE.md

## Project overview

A full-stack template: FastAPI + SQLModel backend, React + TypeScript (Vite) frontend, SQLite, Traefik reverse proxy, Docker Compose for local dev and deployment. The frontend API client is auto-generated from the backend's OpenAPI schema — this coupling drives much of the workflow below.

This is a template repo, not a finished product. It is meant to be forked and modified for your own project. The backend is a minimal FastAPI app with a few example resources (users, items) and a login flow; the frontend is a React SPA that consumes the backend's API.

## Dev environment (this devcontainer)

This repo runs inside a devcontainer with backend and frontend already wired up (no Docker Compose needed inside it); the database is a plain SQLite file. **Use the `run` skill** for how to launch/stop servers, ports, database connection details, and how to verify a change end-to-end — don't rediscover this manually.

Quick reference:
- Backend: `cd backend && fastapi dev app/main.py --port 8000` → `http://localhost:8000`, docs at `/docs`
- Frontend: `cd frontend && npm run dev` → `http://localhost:5173`. The Vite dev server proxies `/api` to the backend (`server.proxy` in `vite.config.ts`); `VITE_API_URL` is empty in `frontend/.env` so the browser calls its own origin — the app works whatever local port VS Code forwards it to (see `NETWORK_TROUBLSHOOTING.md`).
- Database: SQLite file `backend/app.db` (`SQLITE_DB_PATH` in the repo-root `.env`); no server to start. Interactive SQL: `sqlite3 backend/app.db`
- Both dev servers hot-reload; there's normally no need to restart them after an edit.

## Architecture

### Backend (`backend/app/`)

- `main.py` — FastAPI app creation, CORS, Sentry init, mounts `api_router` under `API_V1_STR` (`/api/v1`).
- `api/main.py` — top-level router; wires `login`, `users`, `utils`, `items` routers, plus `private` (only when `ENVIRONMENT == "local"` — test-only endpoints, see `api/routes/private.py`).
- `api/deps.py` — shared FastAPI dependencies: `SessionDep` (DB session), `CurrentUser` (JWT-authenticated user via OAuth2 bearer), `get_current_active_superuser`.
- `api/routes/*.py` — one module per resource; route handlers depend on `SessionDep`/`CurrentUser`. `login.py` and `users.py` call into `crud.py`; `items.py` does its DB access inline in the handlers.
- `models.py` — SQLModel models used simultaneously as Pydantic schemas *and* SQL table definitions. Each resource follows a `Base`/`Create`/`Update`/`Public` split (e.g. `ItemBase`, `ItemCreate`, `ItemUpdate`, `Item` (table=True), `ItemPublic`) — mirror this pattern for new resources rather than inventing a new shape.
- `crud.py` — reusable DB access functions (users, plus `create_item`, currently used only by tests); shared or multi-caller persistence logic goes here.
- `core/config.py` — `Settings` (pydantic-settings), read from `../.env` (repo root, one level above `backend/`). Enforces non-default secrets (`SECRET_KEY`, `FIRST_SUPERUSER_PASSWORD`) — warns in `local`, raises in `staging`/`production`.
- `core/db.py` — engine + `init_db` (creates first superuser; run by `initial_data.py` via `scripts/prestart.sh` on container start).
- `core/security.py` — password hashing (pwdlib/argon2+bcrypt), JWT encoding (decoding lives in `api/deps.py` and, for reset tokens, `utils.py`).
- `alembic/` — migrations; models are imported from `app/models.py`. After changing a model, generate a revision (`alembic revision --autogenerate -m "..."`) and commit the generated file, then `alembic upgrade head`. `scripts/prestart.sh` runs migrations on container start.
- `email-templates/src` (MJML source) → `email-templates/build` (compiled HTML, what the app actually sends). Edit `src`, export via the MJML VS Code extension, commit `build`.

### Frontend (`frontend/src/`)

- `routes/` — TanStack Router file-based routes; `routeTree.gen.ts` is generated, don't edit it. `_layout.tsx` and `routes/_layout/*` are the authenticated shell (admin, items, settings, index); `login.tsx`, `signup.tsx`, `recover-password.tsx`, `reset-password.tsx` are unauthenticated.
- `client/` — generated OpenAPI SDK (axios-based, `asClass: true` service classes). Regenerate, don't hand-edit (see above).
- `main.tsx` — wires `OpenAPI.BASE`/`OpenAPI.TOKEN` (JWT from `localStorage`), a TanStack Query client that redirects to `/login` on 401/403, `ThemeProvider` (dark default), TanStack Router.
- `components/ui/` — shadcn/ui primitives (excluded from Biome linting — treat as vendored).
- `components/{Admin,Items,UserSettings,Sidebar,Common,Pending}/` — feature components.
- `hooks/` — custom hooks.
- Styling: Tailwind CSS v4 (via `@tailwindcss/vite`), `cn()`-style class merging (`clsx`/`tailwind-merge`).

### Auth flow

OAuth2 password flow: `POST /api/v1/login/access-token` returns a JWT (`Token` model), stored in `localStorage` on the frontend and sent as a bearer token. `get_current_user` (in `api/deps.py`) decodes and validates it per-request.
