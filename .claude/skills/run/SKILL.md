---
name: run
description: Use when it is required to run, start, launch, or test this project's dev environment (FastAPI backend + React/Vite frontend + PostgreSQL), or to verify a code change end-to-end inside this devcontainer. Covers how the agent should launch/stop the servers, on which ports, the dev database, and how to check a change worked.
---

# Running the dev environment (agent workflow)

This project's dev environment runs entirely inside this rootless Podman devcontainer --
no Nginx, no Docker-in-Docker, no host-side steps required.

## Launch: two separate background tasks

As the agent, prefer launching the two servers as two independent background Bash tasks:

- Backend: `cd backend && fastapi dev app/main.py --port 8000`
- Frontend: `cd frontend && npm run dev`

(The repo-root `run-backend.sh` / `run-frontend.sh` scripts are human-facing wrappers around
exactly these commands; `run-psql.sh`, `run-init-db.sh` and `run-reset-db.sh` likewise wrap
the psql / init / reset commands documented below.)

Run each with the Bash tool's background option. This gives two separate task IDs, so logs
don't interleave and either side can be restarted without touching the other. Both auto-reload
on file changes (`fastapi dev` watches the backend, Vite HMR watches the frontend) -- there is
normally no need to restart after an edit.

They are independent: if the task only concerns the frontend (or only the backend), just start
that one. Only launch both when the change actually needs them talking to each other (e.g. a
page that calls `/api/...`).

The backend needs PostgreSQL to be running AND initialized (tables + first superuser) -- it
does NOT create tables itself. See the next two sections.

Dependencies (backend pip packages, frontend node_modules) are installed by the devcontainer's
`postCreateCommand`; if one turns out to be missing anyway, restore it with
`cd backend && pip install --user -r requirements-dev.txt` or `cd frontend && npm install`.

## Database (PostgreSQL)

A dev-only PostgreSQL cluster runs inside this devcontainer. It is started automatically every
time the container starts (`postStartCommand`) and is meant to stay up for the container's
whole lifetime. If the backend cannot connect, (re)start the cluster with the idempotent:

    bash .devcontainer/postgres-start.sh

- Connection: database `app-fastapiapp`, user `app-fastapiapp`, on `localhost:5432`, "trust"
  authentication (any password accepted). ALL configuration (`POSTGRES_*`, `FIRST_SUPERUSER*`,
  `SECRET_KEY`, ...) lives in the repo-root `.env`: the backend and Alembic read it via
  pydantic-settings, and `postgres-start.sh` sources it as shell variables. No env vars are
  injected by the devcontainer itself. (Real environment variables would override `.env` for
  the backend, but none are expected here.)
- Interactive SQL: `psql -h localhost -U app-fastapiapp app-fastapiapp`
- Data and logs: `$PGDATA` and `$PGDATA/server.log` (throwaway dev data).
- Schema: managed exclusively by Alembic (`backend/app/alembic/`); nothing creates tables at
  backend startup. See "Initializing the database" below.
- Full reset: stop the backend, run
  `dropdb -h localhost -U postgres app-fastapiapp && createdb -h localhost -U postgres --owner=app-fastapiapp app-fastapiapp`,
  then re-run the initialization below. Browser JWTs issued before the reset reference
  deleted user UUIDs; the backend answers 401 on them (`get_current_user` in `api/deps.py`),
  which makes the frontend drop the stored token and land on `/login` by itself.

## Initializing the database (first run, or after a reset)

The official docker-compose stack runs `backend/scripts/prestart.sh` on boot; this devcontainer
does not, so run two of its three steps manually (idempotent, safe to re-run) -- its first step,
`python app/backend_pre_start.py`, is just a wait-for-DB retry loop needed because compose starts
the backend and database containers in parallel; here PostgreSQL is already up (`pg_ctl -w`), so
skip it:

    cd backend && alembic upgrade head && python app/initial_data.py

(or the equivalent repo-root shortcut: `./run-init-db.sh`)

- `alembic upgrade head` creates/updates the tables.
- `initial_data.py` creates the first superuser from `FIRST_SUPERUSER` /
  `FIRST_SUPERUSER_PASSWORD` in the repo-root `.env` (default: `admin@example.com` /
  `changethis`) -- these are the credentials to log in on the frontend.

Symptom of a missing init: empty database, and logging in on the frontend fails with a 500
(the backend raises an unhandled "relation does not exist" error; API calls go through the
same-origin Vite proxy, so the 500 reaches the browser as-is).

## Ports and routing

- Backend: `http://localhost:8000`, API under `/api/v1/*` (`api_router` mounted with
  `prefix=settings.API_V1_STR` in `app/main.py`).
- Frontend (Vite): `http://localhost:5173`.
- The Vite dev server proxies `/api` to `http://localhost:8000` (`server.proxy` in
  `frontend/vite.config.ts`). `VITE_API_URL` is empty in `frontend/.env`, so the browser
  calls its own origin -- same-origin requests, no CORS involved, and the app works whatever
  local port VS Code forwards the frontend to (see repo-root `NETWORK_TROUBLSHOOTING.md`).
  No Nginx is involved in this environment.

## Verifying a change

- `curl http://localhost:8000/api/v1/utils/health-check/` -- direct backend check (no database
  involved; keep the trailing slash, without it you get a 307 redirect).
- `curl -X POST http://localhost:8000/api/v1/login/access-token -d "username=admin@example.com&password=changethis"`
  -- backend + database check (returns a JWT if the DB is initialized; `/api/v1/items` is no
  good for this: it 401s before touching the database).
- `curl http://localhost:5173/` -- the Vite-served HTML shell of the React SPA (no SSR).

Test suites:

- Backend: `cd backend && python -m pytest`. WARNING: the test session runs against the SAME
  dev database (see `tests/conftest.py`) and deletes ALL users and items at the end -- re-run
  `python app/initial_data.py` afterwards and expect any manually created data to be gone
  (existing browser JWTs then point at deleted users: the backend 401s them and the frontend
  self-recovers by dropping the token and redirecting to `/login`).
- Frontend e2e: `cd frontend && npx playwright test` (the `npm test` script uses `bunx`, but
  bun is not installed here). Requires both dev servers running and a one-time
  `npx playwright install chromium` (no browsers are currently installed).

The checks above only see server-rendered HTML and API responses, not what the browser actually
renders after running the page's JavaScript.

## Visually verifying the frontend

A headless Chromium is available through the `playwright` MCP server (project-scoped in
`.mcp.json`) for anything the checks above can't cover -- React reactivity, client-side
navigation, layout/CSS, interactivity. Point it at the Vite dev server directly
(`http://localhost:5173/...`), not through curl. Typical flow: navigate to the page, then take
a snapshot or screenshot and look at it before describing what changed.

If the `playwright` MCP tools aren't available, say so explicitly rather than claiming a UI change
was visually confirmed.

## Stopping

Use `TaskStop` on the task ID(s) you launched -- it kills the whole process tree cleanly.

Leave the PostgreSQL server running: it belongs to the container, not to your task.
