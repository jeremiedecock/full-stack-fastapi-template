# SQLITE_REFACTORING.md — Remplacement de PostgreSQL par SQLite

Ce document décrit le remplacement complet de PostgreSQL par SQLite dans ce fork,
réalisé le 2026-07-11. Le périmètre est celui du **workflow de dev simplifié**
(voir `JDHP-WORKFLOW.md`) : les fichiers de déploiement en production et le workflow
officiel du template (docker-compose, Traefik, etc.) n'ont pas été touchés et ne sont
**pas** compatibles avec ce changement en l'état.

## Résumé

| | Avant | Après |
|---|---|---|
| Base de données | Cluster PostgreSQL dédié dans le devcontainer, démarré par `postStartCommand` | Fichier SQLite `backend/app.db`, aucun serveur |
| Configuration | `POSTGRES_SERVER/PORT/DB/USER/PASSWORD` dans le `.env` racine | `SQLITE_DB_PATH` dans le `.env` racine |
| Driver | `psycopg[binary]` | module `sqlite3` de la stdlib (aucune dépendance) |
| Migrations | 5 révisions Alembic, spécifiques PostgreSQL | 1 révision initiale régénérée, agnostique du dialecte |
| SQL interactif | `psql` (`./run-psql.sh`) | `sqlite3 backend/app.db` (`./run-sqlite.sh`) |
| Reset | `dropdb` + `createdb` | `rm` du fichier |
| Init (inchangé) | `alembic upgrade head && python app/initial_data.py` | idem (`./run-init-db.sh`) |

Le fonctionnement applicatif est identique : mêmes routes, mêmes modèles, même flux
d'authentification, mêmes tests (60/60 passent).

## Changements backend

### `backend/app/core/config.py`

- Les réglages `POSTGRES_*` et l'URI `PostgresDsn` sont remplacés par :
  - `SQLITE_DB_PATH` (défaut `app.db`) : chemin du fichier de base ; un chemin
    **relatif est résolu par rapport à `backend/`** (constante `BACKEND_DIR`, dérivée
    de `__file__`), et non par rapport au répertoire courant — le comportement est donc
    le même qu'on lance le backend, Alembic ou un script depuis `backend/` ou ailleurs.
  - `SQLITE_DB_FILE` (calculé) : chemin absolu résolu.
  - `SQLALCHEMY_DATABASE_URI` (calculé) : `sqlite:///<chemin absolu>`.
- Le contrôle « secret par défaut » sur `POSTGRES_PASSWORD` a été retiré (il n'y a plus
  de mot de passe) ; ceux sur `SECRET_KEY` et `FIRST_SUPERUSER_PASSWORD` demeurent.

### `backend/app/core/db.py`

L'engine SQLAlchemy est créé avec `connect_args={"check_same_thread": False}` :
FastAPI exécute les routes synchrones dans un pool de threads, et le driver SQLite
interdit par défaut d'utiliser une connexion depuis un autre thread que celui qui l'a
ouverte.

Un écouteur `connect` applique deux PRAGMA à **chaque** connexion :

- `PRAGMA foreign_keys=ON` — indispensable : SQLite n'applique pas les clés étrangères
  par défaut, donc pas le `ON DELETE CASCADE` de `item.owner_id`. Sans ce PRAGMA, la
  suppression d'un utilisateur laisserait ses items orphelins en base.
- `PRAGMA journal_mode=WAL` — permet à des lecteurs et un écrivain concurrents de
  coexister (ex. serveur de dev + suite de tests). SQLite crée alors les fichiers
  annexes `app.db-wal` / `app.db-shm` à côté de la base.

### Migrations Alembic

L'historique de migrations du template était intrinsèquement PostgreSQL et ne pouvait
pas s'exécuter sur SQLite :

- `d98dd8ec85a3` : `CREATE EXTENSION "uuid-ossp"`, type `postgresql.UUID`,
  `uuid_generate_v4()`, séquences ;
- `9c0a54914c78`, `1a31ce608336` : `ALTER TABLE ... ALTER COLUMN` et
  `DROP CONSTRAINT` nommés, que SQLite ne supporte pas.

Comme il s'agit d'un template (données de dev jetables, pas de base existante à faire
évoluer), l'historique a été **remplacé** plutôt qu'adapté : les 5 révisions ont été
supprimées et une révision initiale unique a été régénérée par autogénération
(`0ddbee507554_initialize_models.py`). Elle est agnostique du dialecte (`sa.Uuid`,
`AutoString`, `ForeignKeyConstraint(..., ondelete='CASCADE')`) et produit un schéma
final identique à celui de l'ancienne chaîne.

Dans `env.py`, `render_as_batch=True` a été activé (modes online et offline) : SQLite
ne supportant quasiment pas `ALTER TABLE`, Alembic émettra pour les **futures**
migrations le contournement copie-de-table/renommage (« batch mode »). Le workflow
reste inchangé : modifier `models.py` → `alembic revision --autogenerate -m "..."` →
relire/committer la révision → `alembic upgrade head`.

⚠️ Conséquence pour une base créée avant ce changement : la table `alembic_version`
référence des révisions qui n'existent plus. Sans objet pour PostgreSQL (abandonné),
et pour une base SQLite antérieure le plus simple est un reset (`./run-reset-db.sh`
puis `./run-init-db.sh`).

### Dépendances (`backend/pyproject.toml`)

`psycopg[binary]` est retiré. SQLite est fourni par la stdlib Python via SQLAlchemy :
aucune dépendance n'est ajoutée. (Le paquet reste installé dans l'environnement du
conteneur actuel tant que `pip install -e .` n'est pas relancé ; c'est sans effet.)

## Deux bugs de portage corrigés (liaison UUID)

Le type colonne générique `sa.Uuid` (utilisé par SQLModel sur SQLite) n'accepte que
des **objets `uuid.UUID`** comme paramètres de requête, là où le type natif PostgreSQL
tolérait des chaînes. Deux endroits passaient des chaînes :

1. **`backend/app/api/deps.py` — `get_current_user`** : le `sub` du JWT (une chaîne)
   était passé tel quel à `session.get(User, token_data.sub)`. Sur SQLite, cela levait
   `AttributeError: 'str' object has no attribute 'hex'` → **toutes les routes
   authentifiées répondaient 500**. Le `sub` est désormais parsé en `uuid.UUID` dans le
   bloc `try` existant (`ValueError`/`TypeError` ajoutés au `except`) : un token au
   `sub` malformé produit un 403 propre au lieu d'un 500.
2. **`backend/tests/api/routes/test_private.py`** : la requête de vérification
   comparait `User.id` à l'`id` (chaîne) issu du JSON de la réponse ; il est maintenant
   converti en `uuid.UUID`.

Les autres usages étaient déjà corrects : les paramètres de chemin `id: uuid.UUID`
des routes `items`/`users` sont convertis par FastAPI avant d'atteindre la base.

## Environnement de dev

- **`.env` (racine)** : le bloc `POSTGRES_*` est remplacé par `SQLITE_DB_PATH=app.db`.
  Toujours une seule source de configuration, lue par pydantic-settings ; plus aucun
  script ne « source » le `.env`.
- **`backend/.gitignore`** : `app.db`, `app.db-wal`, `app.db-shm` sont ignorés.
- **Scripts racine** :
  - `run-psql.sh` → supprimé, remplacé par `run-sqlite.sh` (shell `sqlite3` sur la base) ;
  - `run-reset-db.sh` : supprime le fichier de base (backend arrêté) au lieu de
    `dropdb`/`createdb` ; l'init reste à relancer ensuite ;
  - `run-init-db.sh`, `run-backend.sh`, `run-frontend.sh` : inchangés.
- **`.devcontainer/`** :
  - `postgres-start.sh` supprimé ; plus de `postStartCommand` dans
    `devcontainer.json` (rien à démarrer) ; le port 5432 n'est plus forwardé ;
  - `Containerfile` : paquets `postgresql-*`, variable `PGDATA` et ajout de
    `/usr/lib/postgresql/<v>/bin` au `PATH` retirés ; les outils `sqlite3` (déjà
    présents) sont conservés pour le shell interactif.
  - ⚠️ Ces changements ne prennent effet qu'au **prochain rebuild** du devcontainer.
    D'ici là, le cluster PostgreSQL existant tourne encore dans le conteneur courant,
    inutilisé et sans effet ; les données `$PGDATA` sur le volume du home peuvent être
    supprimées à l'occasion.
- **Documentation** mise à jour : `JDHP-WORKFLOW.md` (sections base de données,
  variables d'environnement, dépannage, reset), `.claude/skills/run/SKILL.md`,
  `CLAUDE.md`.

## Vérifications effectuées

- `alembic upgrade head` + `python app/initial_data.py` sur base vierge : tables
  `user`, `item`, `alembic_version` créées, superuser présent, journal WAL actif.
- API via `curl` : health-check ; login superuser (JWT) ; création/listing d'items ;
  création d'un second utilisateur puis login ; **suppression en cascade** (la
  suppression de l'utilisateur supprime bien ses items en base) ; token d'un
  utilisateur supprimé → 401 (auto-déconnexion du frontend préservée) ; token
  invalide → 403.
- Suite de tests backend : **60/60 passent** (`python -m pytest`), exécutée pendant que
  le serveur de dev tournait (validation de la concurrence WAL). Rappel : les tests
  vident la base à la fin → relancer `python app/initial_data.py`.
- Frontend (navigateur piloté via Playwright) : login sur `http://localhost:5173`,
  arrivée sur le dashboard, création d'un item via la boîte de dialogue (toast
  « Item created successfully », item affiché dans le tableau), page Admin affichant
  la liste des utilisateurs.
- Cycle `./run-reset-db.sh` → `./run-init-db.sh` revalidé après coup.

## Différences de comportement connues

Une seule : les champs `created_at` sont désormais renvoyés par l'API **sans offset de
fuseau** (`2026-07-11T23:00:58` au lieu de `2026-07-11T23:00:58+00:00`). SQLite ne
stocke pas le fuseau horaire ; les valeurs restent bien en UTC (générées par
`datetime.now(UTC)`), seule la sérialisation change. Rien ne consomme `created_at`
dans le frontend ni dans les tests, donc aucun impact fonctionnel aujourd'hui. Si un
usage apparaît (affichage de dates côté client), attacher `tzinfo=UTC` à la lecture
(par ex. via un `TypeDecorator` sur la colonne) pour que le client interprète la date
comme de l'UTC et non comme de l'heure locale.

## Limites et hors périmètre

- Les fichiers du workflow officiel (`compose*.yml`, `backend/Dockerfile`,
  `backend/scripts/prestart.sh`, `copier.yml`, docs `development.md`/`deployment.md`…)
  n'ont pas été adaptés : la stack docker-compose suppose toujours un service
  PostgreSQL et ne fonctionnera pas telle quelle avec ce fork.
- SQLite convient au périmètre visé (dev mono-poste). Pour un déploiement multi-process
  ou à écriture concurrente soutenue, revenir à un serveur de base de données.
- Dérive documentaire préexistante, non traitée ici : les sections 5–6 de
  `JDHP-WORKFLOW.md` décrivent un routage cross-origin sans proxy, alors que la
  configuration actuelle passe par le proxy Vite (`VITE_API_URL` vide) comme décrit
  dans `CLAUDE.md` et `NETWORK_TROUBLSHOOTING.md`.
