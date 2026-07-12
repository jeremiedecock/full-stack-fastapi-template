# ADONIS_MIGRATION.md — Remplacement de FastAPI par AdonisJS

Ce document décrit le remplacement complet du backend FastAPI (Python) par un backend
**AdonisJS 6** (TypeScript), réalisé le 2026-07-12. Le périmètre est celui du **workflow
de dev simplifié** (voir `JDHP-WORKFLOW.md`) : les fichiers de déploiement en production
et le workflow officiel du template (docker-compose, Traefik, Dockerfile backend, etc.)
n'ont pas été touchés et ne sont **pas** compatibles avec ce changement en l'état.

## Principe directeur : contrat d'API identique

Le frontend React et son client OpenAPI généré (`frontend/src/client`) n'ont **pas été
modifiés**. Le nouveau backend reproduit à l'identique :

- les **routes** `/api/v1/*` (mêmes chemins, mêmes méthodes, y compris les slashes
  finaux des URLs canoniques du client généré : `/items/`, `/users/`, `/reset-password/`…) ;
- les **formes de réponses** : `UserPublic`/`ItemPublic` (snake_case, UUID, `created_at`),
  listes `{data: [...], count: N}`, pagination `skip`/`limit` (défauts 0/100), tri
  `created_at` décroissant, `Token {access_token, token_type}`, `Message {message}` ;
- le **format d'erreurs** : `{"detail": "<message>"}` pour les erreurs applicatives,
  422 `{"detail": [{"loc", "msg", "type"}]}` pour la validation, 404
  `{"detail": "Not Found"}` pour les routes inconnues — c'est ce que lit le
  `handleError` du frontend (`frontend/src/utils.ts`) ;
- les **codes et messages exacts** attendus par les tests e2e (« Invalid token »,
  « The user with this email already exists in the system », « New password cannot be
  the same as the current one », etc.) ;
- l'**authentification** : OAuth2 password flow (`POST /login/access-token` en
  `application/x-www-form-urlencoded`), JWT **HS256 signé avec le même `SECRET_KEY`**
  et les mêmes claims (`sub` = id utilisateur, `exp` à 8 jours). Les tokens émis par
  l'ancien backend restent donc valides après la migration (vérifié par un test dédié) ;
- la sémantique des dépendances FastAPI `get_current_user` /
  `get_current_active_superuser` : 401 sans token, 403 token invalide, **401 si
  l'utilisateur du token n'existe plus** (c'est ce qui permet au frontend de purger son
  token et de revenir au login après un reset de base), 400 utilisateur inactif,
  403 non-superuser.

Le schéma OpenAPI de l'ancien backend a été exporté et conservé comme **contrat de
référence** dans `backend/openapi.json`. Il est servi sur `/api/v1/openapi.json` et une
doc Swagger UI est disponible sur `/docs`, comme avant.

## Résumé

| | Avant (FastAPI) | Après (AdonisJS) |
|---|---|---|
| Langage / runtime | Python 3.14 | TypeScript / Node 20 |
| Framework | FastAPI + SQLModel/SQLAlchemy | AdonisJS 6 + Lucid (Knex) |
| Driver SQLite | `sqlite3` (stdlib) | `better-sqlite3` v11 |
| Serveur de dev | `fastapi dev app/main.py --port 8000` | `npm run dev` (`node ace serve --hmr`) |
| Migrations | Alembic (`alembic upgrade head`) | Lucid (`node ace migration:run`) |
| Premier superuser | `python app/initial_data.py` | `node ace db:seed` |
| Validation | pydantic (models.py) | VineJS (`app/validators/validators.ts`) |
| Hash mots de passe | argon2/bcrypt (pwdlib) | scrypt (module hash d'Adonis) |
| JWT | pyjwt HS256 | jsonwebtoken HS256 (**compatible**) |
| Emails | lib `emails` + Jinja2 | nodemailer + remplacement `{{ var }}` (mêmes templates) |
| Tests backend | pytest (~45 tests, sur la base de dev) | Japa, 51 tests, **sur une base dédiée `test.db`** |
| Config | pydantic-settings (`.env` racine) | `start/env.ts` (`.env` racine, mêmes précédences) |

## Structure du nouveau backend (`backend/`)

Application générée par `create-adonisjs` (kit API), puis adaptée :

- `start/routes.ts` — toutes les routes sous `/api/v1` : `login`, `users`, `items`,
  `utils`, `private` (uniquement si `ENVIRONMENT=local`, comme avant — utilisé par les
  tests e2e), plus `/api/v1/openapi.json` et `/docs`.
- `start/env.ts` — chargement du **`.env` racine** puis validation du schéma. Reproduit
  pydantic-settings : une vraie variable d'environnement gagne sur le fichier
  (`env_ignore_empty` ⇒ les valeurs vides sont ignorées). Contient aussi le garde-fou
  « secret par défaut » (`changethis` ⇒ warning en local, erreur ailleurs).
- `app/controllers/{login,users,items,utils,private}_controller.ts` — un contrôleur par
  module de routes FastAPI, mêmes handlers, mêmes messages.
- `app/middleware/auth_middleware.ts` — portage de `api/deps.py` (voir ci-dessus) ;
  expose `ctx.currentUser`.
- `app/models/user.ts`, `app/models/item.ts` — tables **`user`/`item` au singulier**
  comme avant, PK UUID en TEXT (générée en `beforeCreate`), `created_at` stocké en
  chaîne ISO-8601 UTC (ordre lexicographique = ordre chronologique), booléens stockés
  en 0/1 (`consume`/`prepare`, better-sqlite3 ne lie pas les booléens). `toPublic()`
  rend la forme `UserPublic`/`ItemPublic` de l'API.
- `app/validators/validators.ts` — mêmes contraintes que pydantic : email ≤ 255,
  mot de passe 8–128, titre 1–255, description ≤ 255, etc.
- `app/exceptions/http_exception.ts` — équivalent de `HTTPException(status, detail)` ;
  `app/exceptions/handler.ts` — rendu des erreurs au format FastAPI.
- `app/services/security.ts` — JWT (accès + reset de mot de passe, mêmes claims que
  `generate_password_reset_token`), hash scrypt, helper UUID.
- `app/services/settings.ts` — portage des réglages calculés de `core/config.py`
  (`ACCESS_TOKEN_EXPIRE_MINUTES` = 8 jours, `EMAIL_RESET_TOKEN_EXPIRE_HOURS` = 48,
  `emailsEnabled()`, `allCorsOrigins()`…).
- `app/services/mailer.ts` — nodemailer ; templates HTML repris **tels quels** de
  l'ancien backend dans `resources/email-templates/{src,build}` (sources MJML +
  compilés ; le workflow « éditer src, exporter via l'extension VS Code MJML,
  commiter build » est inchangé). Ils n'utilisent que des placeholders `{{ var }}`,
  remplacés par une regex.
- `database/migrations/0001_create_user_table.ts`, `0002_create_item_table.ts` — schéma
  équivalent à la révision Alembic initiale : `user(id, email unique, is_active,
  is_superuser, full_name, hashed_password, created_at)`,
  `item(id, title, description, created_at, owner_id → user.id ON DELETE CASCADE)`.
- `database/seeders/first_superuser_seeder.ts` — équivalent de `initial_data.py`
  (idempotent).
- `config/database.ts` — better-sqlite3 sur `SQLITE_DB_PATH` (résolu par rapport à
  `backend/` s'il est relatif, comme avant) + les mêmes pragmas que `core/db.py` :
  `journal_mode=WAL` et `foreign_keys=ON` à chaque connexion (pool `afterCreate`).
- `config/cors.ts` — même politique que le `CORSMiddleware` FastAPI : origines =
  `BACKEND_CORS_ORIGINS` + `FRONTEND_HOST`, credentials, toutes méthodes.
- `config/app.ts` — l'`APP_KEY` d'Adonis (chiffrement interne) est dérivé de
  `SECRET_KEY` (sha256) : pas de nouveau secret à gérer.
- `tests/functional/{login,users,items,utils,private}.spec.ts` + `tests/utils.ts` —
  portage de la suite pytest (voir « Tests »).

### Fichiers d'environnement

- **`.env` racine** (inchangé) : source unique de la configuration applicative.
- **`backend/.env`** (nouveau, commité) : uniquement les paramètres runtime d'Adonis —
  `PORT=8000`, `HOST`, `TZ=UTC`, `LOG_LEVEL`, `NODE_ENV`. C'est l'équivalent des
  anciens flags `fastapi dev --port 8000` (le port doit être dans un `.env` car c'est
  l'assembler d'Adonis qui le lit avant de démarrer le processus serveur).
- **`backend/.env.test`** (nouveau, commité) : surcharges pour `npm test` — base dédiée
  `SQLITE_DB_PATH=test.db`, port 8001, SMTP pointant sur un port fermé (voir « Tests »).

## Changements hors backend

- `run-backend.sh` → `npm run dev` ; `run-init-db.sh` → `node ace migration:run &&
  node ace db:seed` ; `run-reset-db.sh` (commentaires) ; `run-sqlite.sh` inchangé.
- `.devcontainer/devcontainer.json` — `postCreateCommand` : `npm install` dans
  `backend/` au lieu de `pip install` ; extensions VS Code Python remplacées par
  ESLint/Prettier. Le `Containerfile` (base `python:3.14-slim`, qui fournit aussi
  node/npm) n'a pas été modifié : aucun rebuild du conteneur n'est nécessaire.
- `JDHP-WORKFLOW.md`, `.claude/skills/run/SKILL.md`, `CLAUDE.md`, `backend/README.md` —
  mis à jour pour AdonisJS ; `NETWORK_TROUBLSHOOTING.md` — référence CORS mise à jour.
- **Frontend : aucun changement.** La régénération du client (`npm run generate-client`)
  lit `frontend/openapi.json` : en cas d'évolution de l'API, maintenir
  `backend/openapi.json` et le recopier côté frontend.

## Tests

### Suite backend (Japa) — 51/51

Portage de la suite pytest (`tests/api/routes/*`) en tests fonctionnels Japa
(`node ace test functional`, alias `npm test`), avec les mêmes cas : login (token,
mauvais mot de passe, test-token, recovery avec/sans utilisateur, reset avec token
généré, token invalide), users (~25 cas : me, création, doublons 400/409, permissions
403, signup, update/delete admin et self, 404…), items (11 cas), private, utils.
Ajouts : un test de **compatibilité des tokens FastAPI** (JWT forgé « à l'ancienne »
accepté) et un test du **cascade delete** des items à la suppression d'un utilisateur.

Deux différences assumées avec pytest :

1. **Base dédiée** : la suite tourne sur `test.db` (migrée/seedée/rollbackée par le run),
   plus jamais sur la base de dev — l'ancien comportement (« pytest efface tous les
   utilisateurs de `app.db` ») était documenté comme piège dans le skill `run`.
2. Les deux tests pwdlib « login avec hash bcrypt migre vers argon2 » n'ont pas
   d'équivalent : ils testaient la mécanique interne de pwdlib, sans objet ici.

### Suite e2e frontend (Playwright) — 60/62

Exécutée telle quelle contre le nouveau backend (les deux serveurs de dev lancés) :
60 tests passent. Les 2 échecs sont les specs `reset-password` qui exigent un
**MailCatcher sur `localhost:1080`**, absent de ce devcontainer (échec `ECONNREFUSED`
avant tout appel au backend) : condition préexistante, indépendante de la migration.

### Vérifications manuelles

- Batterie curl exhaustive sur toutes les routes (nominal + erreurs 400/401/403/404/409/422,
  slashes finaux, CORS preflight, `/docs`, `openapi.json`).
- Parcours navigateur (Chromium headless) : login superuser, dashboard, création d'un
  item (toast + affichage), page Admin (liste, rôles, statuts).

## Différences de comportement connues

- **Slash final indifférent** : FastAPI répondait 307 sur `/api/v1/items` (sans slash) ;
  le routeur Adonis accepte les deux formes directement. Aucun impact client.
- **`created_at`** : précision milliseconde au format `2026-07-12T12:08:03.925Z`
  (FastAPI : microsecondes). Un tri secondaire sur `rowid` garantit un ordre stable
  entre lignes créées dans la même milliseconde.
- **Messages de validation 422** : formulations VineJS (« The password field must be
  defined ») au lieu de pydantic (« Field required ») — même structure JSON, et aucun
  de ces textes n'est affiché ni testé côté frontend (la validation UI est faite par
  react-hook-form avec ses propres messages).
- **Hash scrypt** au lieu d'argon2 : sans impact car la base doit être recréée (voir
  ci-dessous) ; les mots de passe sont re-hashés à la création des comptes.
- **500 non gérés** : corps JSON de debug Adonis au lieu du texte « Internal Server
  Error » — le frontend affiche « Something went wrong. » dans les deux cas.
- **Envoi d'email** : comme la lib `emails` de l'ancien backend, un échec SMTP est
  loggé mais ne fait pas échouer la requête ; appeler un endpoint d'envoi sans SMTP
  configuré reste une erreur 500 (parité avec l'`assert` de `app/utils.py`).

## Migration d'une base existante

Le fichier `app.db` de l'ancien backend n'est **pas** réutilisable tel quel (suivi de
migrations `alembic_version` vs `adonis_schema`, hash argon2 vs scrypt). Procédure :

```bash
./run-reset-db.sh && ./run-init-db.sh
```

Les tokens navigateur émis avant le reset pointent vers des utilisateurs supprimés :
le backend répond 401 et le frontend revient de lui-même au login (comportement
préservé de l'ancien backend).

## Limites et hors périmètre

- **Génération OpenAPI** : Adonis ne génère pas le schéma automatiquement comme
  FastAPI. `backend/openapi.json` est le contrat exporté de l'ancien backend, à
  maintenir **à la main** en cas d'évolution de l'API (ou à outiller plus tard, p.ex.
  avec adonis-autoswagger).
- **Workflow officiel** non porté : `compose*.yml`, `backend/Dockerfile` (supprimé),
  `scripts/`, `pyproject.toml`/`uv.lock` racine, GitHub Actions — obsolètes vis-à-vis
  du nouveau backend.
- **Node 20 vs outillage récent** : le devcontainer fournit Node 20 ; la dernière
  génération d'outillage Adonis vise Node ≥ 24. Le scaffolding a été fait avec
  `create-adonisjs@2` et des versions compatibles (`@adonisjs/core` 6.18,
  `better-sqlite3` 11), verrouillées par `package-lock.json`. Monter Node dans le
  `Containerfile` est un chantier ultérieur raisonnable.
- **Sentry** : l'init Sentry (production uniquement dans l'ancien backend) n'a pas été
  portée — hors périmètre du workflow de dev local.
- **Environnement** : la limite inotify de l'hôte peut empêcher les watchers HMR de
  démarrer (`EMFILE`) — voir le dépannage dans `JDHP-WORKFLOW.md` §6.
