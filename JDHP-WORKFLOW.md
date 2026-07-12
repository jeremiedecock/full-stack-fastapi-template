# JDHP-WORKFLOW.md — Workflow de dev simplifié (sans docker-compose)

Ce document explique la procédure de développement **allégée** utilisée dans ce fork, qui
remplace la procédure officielle du template (basée sur docker-compose) par un devcontainer
unique contenant le backend, le frontend et une base de données SQLite.

Il explique aussi *pourquoi* ça marche : d'où viennent les variables d'environnement, comment
le frontend parle au backend, et comment initialiser la base.

> **Note historique** : le backend était à l'origine en FastAPI (Python) ; il a été réécrit
> en **AdonisJS 6** (TypeScript) **à contrat d'API identique** — mêmes routes `/api/v1/*`,
> mêmes réponses, mêmes erreurs, mêmes JWT (signés avec le même `SECRET_KEY`). Le frontend
> et son client généré n'ont pas changé. Le schéma OpenAPI de référence est conservé dans
> `backend/openapi.json`.

## Vue d'ensemble

| | Procédure officielle (obsolète ici) | Procédure allégée (ce devcontainer) |
|---|---|---|
| Orchestration | `docker compose watch` (backend, frontend, db, Traefik, adminer…) | rien — tout tourne dans le devcontainer |
| Base de données | PostgreSQL (conteneur `db`) | **SQLite** : un simple fichier, aucun serveur à démarrer |
| Init de la base | automatique au boot des conteneurs | **manuelle** (voir « Initialiser la base ») |
| Routage front → back | Traefik | proxy du serveur de dev Vite (`/api` → `localhost:8000`) |

## 1. Démarrer les serveurs

Deux processus indépendants, à lancer chacun dans son terminal :

```bash
cd backend && npm run dev                            # raccourci : ./run-backend.sh
```

```bash
cd frontend && npm run dev                           # raccourci : ./run-frontend.sh
```

- Backend (AdonisJS) : http://localhost:8000 — API sous `/api/v1/*`, doc Swagger sur `/docs`.
- Frontend (Vite) : http://localhost:5173
- Les deux rechargent automatiquement à la modification des fichiers (HMR Adonis via
  hot-hook, HMR Vite) ; inutile de les redémarrer après une édition.

Les dépendances (node_modules du backend et du frontend) sont installées une fois pour
toutes par le `postCreateCommand` du devcontainer.

## 2. La base SQLite de dev

La base de données est un simple fichier SQLite : **`backend/app.db`** (chemin configurable
via `SQLITE_DB_PATH` dans le `.env` racine ; un chemin relatif est résolu par rapport à
`backend/`, quel que soit le répertoire courant). Il n'y a **aucun serveur de base de
données** : rien à démarrer, rien à surveiller — le moteur SQLite est embarqué dans le
processus backend (module `better-sqlite3`, via Lucid/Knex).

- Le fichier est créé automatiquement au premier accès (par `node ace migration:run`,
  voir section 3). Il est ignoré par git (`backend/.gitignore`).
- SQL interactif : `sqlite3 backend/app.db` (raccourci : `./run-sqlite.sh`).
- SQLite crée aussi `app.db-wal` / `app.db-shm` à côté du fichier : c'est le journal
  WAL, activé par le backend (`PRAGMA journal_mode=WAL` dans `config/database.ts`) pour que
  lecteurs et écrivain concurrents cohabitent (ex. serveur de dev + suite de tests).
  Le backend active aussi `PRAGMA foreign_keys=ON` à chaque connexion — SQLite n'applique
  pas les clés étrangères (donc pas le `ON DELETE CASCADE` de `item.owner_id`) sans ça.

⚠️ **Le backend ne crée jamais les tables lui-même** : ni au démarrage, ni ailleurs.
Le schéma est géré exclusivement par les migrations Lucid (`backend/database/migrations/`).
Une base fraîche est donc vide tant qu'on n'a pas exécuté l'initialisation ci-dessous.

## 3. Initialiser la base (première fois, ou après un reset)

Deux étapes, idempotentes et ré-exécutables sans risque :

```bash
cd backend && node ace migration:run && node ace db:seed
```

(Raccourci : `./run-init-db.sh` à la racine du repo fait exactement ça.)

- `node ace migration:run` — applique les migrations : crée les tables `user`, `item`
  (et `adonis_schema`, l'équivalent Lucid de la table `alembic_version`).
- `node ace db:seed` — exécute `database/seeders/first_superuser_seeder.ts`, qui crée le
  premier superuser s'il n'existe pas déjà.

### Identifiants de connexion

Le premier superuser est créé à partir de `FIRST_SUPERUSER` / `FIRST_SUPERUSER_PASSWORD`
lus dans le `.env` à la racine du repo. Valeurs par défaut :

- **email : `admin@example.com`**
- **mot de passe : `changethis`**

Ce sont les identifiants à utiliser sur http://localhost:5173/login.

## 4. D'où viennent les variables d'environnement

**Source principale : le fichier `.env` à la racine du repo.** Il est chargé par
`backend/start/env.ts` avec les mêmes règles de précédence que l'ancien backend
(pydantic-settings) :

1. une **vraie variable d'environnement** gagne toujours sur le `.env` ;
2. les **valeurs vides** du `.env` sont ignorées (ex. `SMTP_HOST=` ⇒ non défini).

On y trouve : `SQLITE_DB_PATH`, `FIRST_SUPERUSER*`, `SECRET_KEY`, `PROJECT_NAME`,
`FRONTEND_HOST`, `BACKEND_CORS_ORIGINS`, `SMTP_*`, etc.

Cas à part (déjà le cas avant la migration pour `frontend/.env`) :

- **`backend/.env`** (commité) ne contient que les paramètres *runtime* d'Adonis —
  `PORT=8000`, `HOST`, `TZ`, `LOG_LEVEL`, `NODE_ENV`. C'est l'équivalent de l'ancien
  `fastapi dev app/main.py --port 8000` : rien d'applicatif, pas de secrets.
- **`backend/.env.test`** (commité) : surcharges pour `npm test` — notamment une base
  dédiée `test.db`, pour que la suite de tests **ne touche jamais** la base de dev.
- **`frontend/.env`** (`VITE_API_URL`) est lu par Vite, indépendamment de tout ça
  (voir section 5).

Le devcontainer lui-même n'injecte **aucune** variable (`devcontainer.json` n'a ni
`containerEnv` ni `--env-file`). Modifier le `.env` racine ne demande **pas** de rebuild
du conteneur — il suffit de relancer le processus concerné.

## 5. Comment le frontend parle au backend

Le navigateur appelle **sa propre origine** et le serveur de dev Vite fait proxy :

- `frontend/.env` définit `VITE_API_URL=` (vide) ⇒ le client généré appelle
  `/api/v1/...` sur l'origine de la page.
- Le serveur Vite proxifie `/api` vers `http://localhost:8000` (`server.proxy` dans
  `frontend/vite.config.ts`). Requêtes same-origin ⇒ pas de CORS en jeu, et l'appli
  fonctionne quel que soit le port local que VS Code redirige (voir
  `NETWORK_TROUBLSHOOTING.md`).
- La config CORS du backend (`config/cors.ts`, alimentée par `FRONTEND_HOST` et
  `BACKEND_CORS_ORIGINS` du `.env` racine) reste en place pour le cas « appel direct
  cross-origin » (`VITE_API_URL=http://localhost:8000`).
- Le JWT est stocké dans `localStorage` (`access_token`) et envoyé en bearer token. Il est
  valable **8 jours** (`ACCESS_TOKEN_EXPIRE_MINUTES` dans `app/services/settings.ts`) : la
  session survit donc aux redémarrages du navigateur, des serveurs de dev et même aux
  rebuilds du devcontainer. Les tokens émis par l'ancien backend FastAPI restent valides
  (même algorithme HS256, même `SECRET_KEY`). Déconnexion : menu utilisateur en bas de la
  sidebar → Log Out.

## 6. Dépannage

### Le login échoue avec une erreur 500

C'est le symptôme d'une **base non initialisée** : la route de login interroge la table
`user`, qui n'existe pas → erreur `no such table: user` → HTTP 500. Remède :
l'initialisation de la section 3.

### Vérifications rapides

```bash
# Backend vivant (sans DB) :
curl http://localhost:8000/api/v1/utils/health-check/

# Backend + DB initialisée (retourne un JWT) :
curl -X POST http://localhost:8000/api/v1/login/access-token \
     -d "username=admin@example.com&password=changethis"

# Frontend (coquille HTML servie par Vite, pas de SSR) :
curl http://localhost:5173/
```

Note : `GET /api/v1/items` ne teste **pas** la DB — il renvoie 401 avant d'y toucher.
(Contrairement à l'ancien backend, le slash final est indifférent : plus de redirection 307.)

### Pas de page de login : j'arrive directement sur le dashboard

Ce n'est pas un bug : la session vit dans le `localStorage` du navigateur (token valable
8 jours, voir section 5), pas côté serveur. Redémarrer les serveurs ou le devcontainer ne
déconnecte pas. Pour revenir au login : menu utilisateur → Log Out, ou supprimer la clé
`access_token` (DevTools → Application → Local Storage), ou fenêtre privée.

### `EMFILE: too many open files` au démarrage d'un serveur de dev

Les watchers de fichiers (Vite, Adonis `--hmr`) créent des instances inotify, dont la
limite noyau (`fs.inotify.max_user_instances`, souvent 128) est **partagée avec l'hôte**
en podman rootless. Si l'hôte (IDE, navigateurs…) sature la limite, les serveurs de dev
ne peuvent plus démarrer leur watcher. Remèdes : côté hôte,
`sudo sysctl fs.inotify.max_user_instances=512` (ou fermer des applications) ; à défaut,
lancer sans watcher (`node ace serve` sans `--hmr`) et/ou en polling
(`CHOKIDAR_USEPOLLING=true npm run dev` pour Vite).

### Reset complet de la base

```bash
# backend arrêté :
rm -f backend/app.db backend/app.db-wal backend/app.db-shm
# puis ré-exécuter l'initialisation (section 3)
```

(`./run-reset-db.sh` fait l'étape rm ; l'init de la section 3 reste à lancer.)

Après un reset, les tokens encore présents dans les navigateurs référencent des utilisateurs
supprimés : le backend leur répond **401** (`app/middleware/auth_middleware.ts`), ce qui
fait purger le token par le frontend et ramène automatiquement au login.

## 7. Tests

- **Backend (Japa)** : `cd backend && npm test`. La suite utilise **sa propre base**
  (`test.db`, cf. `backend/.env.test`) : contrairement à l'ancienne suite pytest, elle ne
  touche pas à `app.db` et ne supprime aucune donnée de dev.
- **Frontend (Playwright e2e)** : `cd frontend && npx playwright test`, avec les deux
  serveurs de dev démarrés.
