# Backend (AdonisJS)

AdonisJS 6 (TypeScript) + Lucid ORM + SQLite. Ce backend remplace l'ancien backend
FastAPI **à contrat d'API identique** : mêmes routes sous `/api/v1`, mêmes formes de
réponses et d'erreurs (`{"detail": ...}`), mêmes règles d'authentification (JWT HS256
signé avec `SECRET_KEY`, porteur `Authorization: Bearer`). Le frontend et son client
généré fonctionnent sans modification.

Voir `../JDHP-WORKFLOW.md` pour le workflow de développement complet (démarrage,
initialisation de la base, dépannage).

## Commandes

```bash
npm run dev              # serveur de dev sur http://localhost:8000 (HMR)
node ace migration:run   # applique les migrations (crée backend/app.db)
node ace db:seed         # crée le premier superuser (FIRST_SUPERUSER du .env racine)
npm test                 # suite de tests Japa (utilise sa propre base test.db)
npm run typecheck        # tsc --noEmit
npm run lint             # eslint
```

## Configuration

Tout vient du **`.env` à la racine du repo** (chargé par `start/env.ts`, mêmes règles
de précédence que pydantic-settings : une vraie variable d'environnement gagne, les
valeurs vides sont ignorées). Le `backend/.env` local (commité) ne contient que les
paramètres runtime Adonis (PORT=8000, TZ, LOG_LEVEL…) — l'équivalent de l'ancien
`fastapi dev --port 8000`.

## Structure

- `start/routes.ts` — toutes les routes API (contrat FastAPI conservé, voir
  `openapi.json` : le schéma OpenAPI de référence, servi sur `/api/v1/openapi.json`,
  documentation Swagger UI sur `/docs`).
- `app/controllers/` — un contrôleur par ressource (login, users, items, utils, private).
- `app/models/` — modèles Lucid `User` et `Item` (tables `user`/`item`, PK UUID texte,
  `toPublic()` = formes `UserPublic`/`ItemPublic` de l'API).
- `app/middleware/auth_middleware.ts` — authentification JWT (port de `get_current_user`).
- `app/validators/validators.ts` — validation VineJS (mêmes contraintes que pydantic).
- `app/exceptions/` — `HttpException(status, detail)` + handler qui rend les erreurs au
  format FastAPI.
- `app/services/` — `security.ts` (JWT, hash), `mailer.ts` (emails), `settings.ts`
  (portage de `config.py`).
- `database/migrations/` — schéma (remplace Alembic) ; `database/seeders/` — premier
  superuser (remplace `initial_data.py`).
- `resources/email-templates/` — sources MJML (`src/`) et HTML compilés (`build/`),
  repris tels quels de l'ancien backend.
