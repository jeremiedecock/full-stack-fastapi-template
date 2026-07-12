import path from 'node:path'
import app from '@adonisjs/core/services/app'
import { defineConfig } from '@adonisjs/lucid'
import env from '#start/env'

/*
| The database is a plain SQLite file. SQLITE_DB_PATH comes from the repo-root
| .env; a relative path resolves against the backend directory (the app root),
| whatever the current working directory is -- same rule as the previous
| FastAPI backend.
*/
const dbFile = path.resolve(app.makePath(), env.get('SQLITE_DB_PATH', 'app.db'))

const dbConfig = defineConfig({
  connection: 'sqlite',
  connections: {
    sqlite: {
      client: 'better-sqlite3',
      connection: {
        filename: dbFile,
      },
      pool: {
        // Same pragmas as the previous backend (app/core/db.py):
        // - SQLite does not enforce foreign keys (and therefore the
        //   ON DELETE CASCADE of item.owner_id) unless asked per-connection;
        // - WAL lets concurrent readers and a writer coexist (e.g. dev
        //   server + test run).
        afterCreate(conn: any, done: (err: Error | null, connection: any) => void) {
          conn.pragma('journal_mode = WAL')
          conn.pragma('foreign_keys = ON')
          done(null, conn)
        },
      },
      useNullAsDefault: true,
      migrations: {
        naturalSort: true,
        paths: ['database/migrations'],
      },
    },
  },
})

export default dbConfig
