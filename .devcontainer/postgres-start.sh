#!/usr/bin/env bash

# Initialize (on first run) and start the development-only PostgreSQL cluster of this
# devcontainer. Called by postStartCommand (see devcontainer.json) every time the
# container starts; idempotent, so it is also safe to re-run manually at any time:
#
#     bash .devcontainer/postgres-start.sh
#
# The cluster cannot be prepared at image build time: the UID of "user" may be rewritten
# when the container is created (see the PGDATA comment in the Containerfile), and
# PostgreSQL requires the data directory to be owned by the user running the server. So
# everything is done here, at runtime, as the current user -- no root, no "postgres"
# system account.
#
# The server listens on localhost:5432 with "trust" authentication (initdb --auth=trust):
# throwaway single-user dev data, fine here, never acceptable in production. It is meant
# to stay up for the whole lifetime of the container, so there is no matching stop script.

set -o errexit
set -o nounset
set -o pipefail

# Load the POSTGRES_* connection settings from the repo-root .env (single source of
# truth, also read by the backend via pydantic-settings). Real environment variables
# would take precedence for the backend, but none are expected in this devcontainer.
set -o allexport
source "$(dirname "${BASH_SOURCE[0]}")/../.env"
set +o allexport

# Fail fast with a clear message if the expected environment is missing.
: "${PGDATA:?must be set (see .devcontainer/Containerfile)}"
: "${POSTGRES_USER:?must be set (see the repo-root .env)}"
: "${POSTGRES_DB:?must be set (see the repo-root .env)}"

# Initialize the cluster on first run.
if [ ! -f "${PGDATA}/PG_VERSION" ]; then
    mkdir -p "${PGDATA}"
    # --encoding is explicit because the image only provides the "C" locale, whose
    # default encoding would otherwise be SQL_ASCII (no encoding validation at all).
    initdb --auth=trust --username=postgres --encoding=UTF8
    # Keep the Unix socket inside $PGDATA: the default socket directory
    # (/var/run/postgresql) is root-owned and this cluster runs as an unprivileged user.
    echo "unix_socket_directories = '${PGDATA}'" >> "${PGDATA}/postgresql.conf"
fi

# Remove a stale postmaster.pid left behind when the container was killed without a
# clean PostgreSQL shutdown (e.g. a devcontainer rebuild). $PGDATA lives on a persistent
# volume, so the file survives; in the new container its recorded PID may be reused by an
# unrelated process, which fools both "pg_ctl status" (reports the server as running) and
# the postmaster itself (refuses to start). Only delete it if that PID is not a postgres.
PID_FILE="${PGDATA}/postmaster.pid"
if [ -f "${PID_FILE}" ]; then
    old_pid="$(head -n 1 "${PID_FILE}")"
    if [ "$(ps -p "${old_pid}" -o comm= 2>/dev/null)" != "postgres" ]; then
        echo "Removing stale ${PID_FILE} (PID ${old_pid} is not a postgres process)."
        rm -f "${PID_FILE}"
    fi
fi

# Start the server if it is not already running (pg_ctl reads $PGDATA).
if ! pg_ctl status > /dev/null 2>&1; then
    pg_ctl -l "${PGDATA}/server.log" -w start
fi

# Create the application role and database on first run. The backend connects with these
# names (see the POSTGRES_* variables in the repo-root .env and backend/app/core/db.py).
# PGHOST points psql/createuser/createdb at the Unix socket configured above.
export PGHOST="${PGDATA}"
if [ -z "$(psql --username=postgres --tuples-only --no-align \
        --command="SELECT 1 FROM pg_roles WHERE rolname = '${POSTGRES_USER}'")" ]; then
    createuser --username=postgres --no-superuser --no-createdb --no-createrole "${POSTGRES_USER}"
fi
if [ -z "$(psql --username=postgres --tuples-only --no-align \
        --command="SELECT 1 FROM pg_database WHERE datname = '${POSTGRES_DB}'")" ]; then
    createdb --username=postgres --owner="${POSTGRES_USER}" "${POSTGRES_DB}"
fi

echo "PostgreSQL is ready: database '${POSTGRES_DB}', user '${POSTGRES_USER}', localhost:5432 (PGDATA=${PGDATA})."
