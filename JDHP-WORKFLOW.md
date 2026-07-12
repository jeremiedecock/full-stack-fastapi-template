# JDHP-WORKFLOW.md — Workflow de dev simplifié (sans docker-compose)

Ce document explique la procédure de développement **allégée** utilisée dans ce fork, qui
remplace la procédure officielle du template (basée sur docker-compose) par un devcontainer
unique contenant le backend, le frontend et une base de données SQLite.

Il explique aussi *pourquoi* ça marche : d'où viennent les variables d'environnement, comment
le frontend parle au backend, et ce que fait la procédure officielle qu'il faut reproduire à
la main (l'initialisation de la base).

## Vue d'ensemble

| | Procédure officielle | Procédure allégée (ce devcontainer) |
|---|---|---|
| Orchestration | `docker compose watch` (backend, frontend, db, Traefik, adminer…) | rien — tout tourne dans le devcontainer |
| Base de données | PostgreSQL (conteneur `db`) | **SQLite** : un simple fichier, aucun serveur à démarrer |
| Init de la base | automatique : le conteneur `prestart` exécute `backend/scripts/prestart.sh` à chaque boot | **manuelle** (voir « Initialiser la base ») |
| Routage front → back | Traefik / proxy | aucun proxy : le navigateur appelle directement `http://localhost:8000` |

## 1. Démarrer les serveurs

Deux processus indépendants, à lancer chacun dans son terminal :

```bash
cd backend && fastapi dev app/main.py --port 8000    # raccourci : ./run-backend.sh
```

```bash
cd frontend && npm run dev                           # raccourci : ./run-frontend.sh
```

- Backend : http://localhost:8000 — API sous `/api/v1/*`, doc Swagger sur `/docs`.
- Frontend : http://localhost:5173
- Les deux rechargent automatiquement à la modification des fichiers (watch `fastapi dev`,
  HMR Vite) ; inutile de les redémarrer après une édition.

Les dépendances (pip, node_modules) sont installées une fois pour toutes par le
`postCreateCommand` du devcontainer.

## 2. La base SQLite de dev

La base de données est un simple fichier SQLite : **`backend/app.db`** (chemin configurable
via `SQLITE_DB_PATH` dans le `.env` racine ; un chemin relatif est résolu par rapport à
`backend/`, quel que soit le répertoire courant). Il n'y a **aucun serveur de base de
données** : rien à démarrer, rien à surveiller — le moteur SQLite est embarqué dans le
processus backend (module `sqlite3` de la stdlib Python, via SQLAlchemy).

- Le fichier est créé automatiquement au premier accès (par `alembic upgrade head`,
  voir section 3). Il est ignoré par git (`backend/.gitignore`).
- SQL interactif : `sqlite3 backend/app.db` (raccourci : `./run-sqlite.sh`).
- SQLite crée aussi `app.db-wal` / `app.db-shm` à côté du fichier : c'est le journal
  WAL, activé par le backend (`PRAGMA journal_mode=WAL` dans `app/core/db.py`) pour que
  lecteurs et écrivain concurrents cohabitent (ex. serveur de dev + suite de tests).
  Le backend active aussi `PRAGMA foreign_keys=ON` à chaque connexion — SQLite n'applique
  pas les clés étrangères (donc pas le `ON DELETE CASCADE` de `item.owner_id`) sans ça.

⚠️ **Le backend ne crée jamais les tables lui-même** : ni au démarrage, ni via un lifespan.
Le schéma est géré exclusivement par Alembic (avec `render_as_batch=True` dans
`app/alembic/env.py`, car SQLite ne supporte quasiment pas `ALTER TABLE`). Une base fraîche
est donc vide tant qu'on n'a pas exécuté l'initialisation ci-dessous.

## 3. Initialiser la base (première fois, ou après un reset)

C'est **l'étape que la procédure officielle fait automatiquement** et que la procédure
allégée doit faire à la main. Dans la stack docker-compose, `backend/scripts/prestart.sh`
est exécuté à chaque boot et enchaîne : attente de la DB → migrations → données initiales.
Ici, on reproduit ses deux étapes utiles (idempotentes, ré-exécutables sans risque) :

```bash
cd backend && alembic upgrade head && python app/initial_data.py
```

(Raccourci : `./run-init-db.sh` à la racine du repo fait exactement ça.)

- `alembic upgrade head` — applique les migrations : crée les tables `user`, `item`
  (et `alembic_version`).
- `python app/initial_data.py` — appelle `init_db()` (`app/core/db.py`), qui crée le premier
  superuser s'il n'existe pas déjà.

### Identifiants de connexion

Le premier superuser est créé à partir de `FIRST_SUPERUSER` / `FIRST_SUPERUSER_PASSWORD`
lus dans le `.env` à la racine du repo. Valeurs par défaut :

- **email : `admin@example.com`**
- **mot de passe : `changethis`**

Ce sont les identifiants à utiliser sur http://localhost:5173/login.

## 4. D'où viennent les variables d'environnement

**Une seule source : le fichier `.env` à la racine du repo.** Il est consommé par deux
mécanismes :

1. **pydantic-settings** (`backend/app/core/config.py`, `env_file="../.env"`) — pour le
   backend et Alembic : `SQLITE_DB_PATH`, `FIRST_SUPERUSER*`, `SECRET_KEY`, `PROJECT_NAME`,
   etc.

Le devcontainer lui-même n'injecte **aucune** variable (`devcontainer.json` n'a ni
`containerEnv` ni `--env-file`). Conséquences pratiques :

- modifier le `.env` ne demande **pas** de rebuild du conteneur — il suffit de relancer le
  processus concerné (backend, script, …) ;
- `SQLITE_DB_PATH` (par défaut `app.db`) désigne le fichier de base de données, résolu
  par rapport à `backend/` s'il est relatif.

Règle de précédence à garder en tête : pour pydantic-settings, une vraie variable
d'environnement gagne toujours sur le `.env`. Aucune n'est définie dans ce devcontainer,
mais si une variable `SQLITE_DB_PATH` ou autre traîne dans l'environnement (export manuel,
profil shell), c'est elle qui s'appliquera.

Cas à part : `frontend/.env` (`VITE_API_URL`) est lu par Vite, indépendamment de tout ça
(voir section 5).

## 5. Comment le frontend parle au backend

Il n'y a **aucun proxy** (ni Traefik, ni proxy Vite) : le navigateur appelle directement le
backend.

- `frontend/.env` définit `VITE_API_URL=http://localhost:8000`.
- `frontend/src/main.tsx` fait `OpenAPI.BASE = import.meta.env.VITE_API_URL` — toutes les
  requêtes du client généré partent vers `http://localhost:8000/api/v1/...`.
- C'est du cross-origin (`:5173` → `:8000`), autorisé par la config CORS du backend :
  `FRONTEND_HOST` (par défaut `http://localhost:5173`) fait partie des origines autorisées.
- Le JWT est stocké dans `localStorage` (`access_token`) et envoyé en bearer token. Il est
  valable **8 jours** (`ACCESS_TOKEN_EXPIRE_MINUTES` dans `config.py`) : la session survit
  donc aux redémarrages du navigateur, des serveurs de dev et même aux rebuilds du
  devcontainer. Déconnexion : menu utilisateur en bas de la sidebar → Log Out.

## 6. Dépannage

### « Erreur réseau » sur la page de login

C'est le symptôme d'une **base non initialisée**. Mécanisme :

1. La route de login interroge la table `user`, qui n'existe pas →
   exception `no such table: user` → HTTP 500 non géré.
2. Une exception non gérée court-circuite le middleware CORS : la réponse 500 arrive au
   navigateur **sans en-têtes CORS**.
3. Comme la requête est cross-origin, le navigateur bloque la réponse, et axios la
   rapporte comme « Network Error » au lieu d'un 500.

Remède : l'initialisation de la section 3.

### Vérifications rapides

```bash
# Backend vivant (sans DB) — garder le slash final, sinon redirection 307 :
curl http://localhost:8000/api/v1/utils/health-check/

# Backend + DB initialisée (retourne un JWT) :
curl -X POST http://localhost:8000/api/v1/login/access-token \
     -d "username=admin@example.com&password=changethis"

# Frontend (coquille HTML servie par Vite, pas de SSR) :
curl http://localhost:5173/
```

Note : `GET /api/v1/items` ne teste **pas** la DB — il renvoie 401 avant d'y toucher.

### Pas de page de login : j'arrive directement sur le dashboard

Ce n'est pas un bug : la session vit dans le `localStorage` du navigateur (token valable
8 jours, voir section 5), pas côté serveur. Redémarrer les serveurs ou le devcontainer ne
déconnecte pas. Pour revenir au login : menu utilisateur → Log Out, ou supprimer la clé
`access_token` (DevTools → Application → Local Storage), ou fenêtre privée.

### Reset complet de la base

```bash
# backend arrêté :
rm -f backend/app.db backend/app.db-wal backend/app.db-shm
# puis ré-exécuter l'initialisation (section 3)
```

(`./run-reset-db.sh` fait l'étape rm ; l'init de la section 3 reste à lancer.)

Après un reset, les tokens encore présents dans les navigateurs référencent des utilisateurs
supprimés : le backend leur répond **401** (`get_current_user`, `backend/app/api/deps.py`),
ce qui fait purger le token par le frontend et ramène automatiquement au login. (Avant ce
correctif, le backend répondait 404 et on restait bloqué sur un dashboard fantôme, sans nom
d'utilisateur ni menu de déconnexion.)

## Référence : ce que fait le prestart.sh officiel

`backend/scripts/prestart.sh` (exécuté automatiquement par la stack docker-compose,
manuellement remplacé ici par la section 3) :

```bash
python app/backend_pre_start.py   # attend que la DB réponde (retry) — inutile ici,
                                  # SQLite est un fichier local, toujours « disponible »
alembic upgrade head              # migrations → section 3
python app/initial_data.py        # premier superuser → section 3
```
