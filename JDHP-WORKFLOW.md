# JDHP-WORKFLOW.md — Workflow de dev simplifié (sans docker-compose)

## Retour Fable5

Le projet frontend-vuejs/ est complet : npm run check (vue-tsc) et npm run build passent sans erreur, et les trois serveurs tournent ensemble (backend :8000, React :5173, Vue :5174). Le README documente la stack, la table de correspondance React → Vue fichier par fichier et la procédure de régénération du client API.

### Stack retenue (équivalents idiomatiques Vue)

| Rôle | React | Vue |
| --- | --- | --- |
| Framework / routage | React 19, TanStack Router | Vue 3.5 `<script setup>`, Vue Router 4 (guards + meta.title) |
| Data / tableaux | TanStack Query & Table | les mêmes libs, ports Vue officiels (@tanstack/vue-query, vue-table) |
| Formulaires | react-hook-form + zod v4 | vee-validate 4 + zod v4 |
| UI | shadcn/ui sur Radix | port manuel des composants shadcn sur reka-ui (Radix pour Vue), classes Tailwind copiées à l'identique, index.css copié à l'octet près |
| Toasts / icônes / thème | sonner, lucide-react + react-icons, ThemeProvider | vue-sonner, lucide-vue-next + SVG FA inlinés, composable useTheme.ts (même clé vite-ui-theme, défaut dark) |
| Client API | @hey-api/openapi-ts | identique : régénéré depuis l'OpenAPI exporté du backend (sortie byte-identique à celle du React, preuve qu'il n'est ni copié ni écrit à la main) |

Seule adaptation backend : ajout de http://localhost:5174 à BACKEND_CORS_ORIGINS dans le .env racine.

### Validation Playwright effectuée (React et Vue côte à côte, même backend)

- Captures comparées : login, dashboard, items (vide, remplie, pagination, thème clair, sidebar repliée), admin, settings, dialogs — identiques au pixel près ; les arbres d'accessibilité sont superposables. Seule différence visible : les boutons TanStack Devtools du React (outillage dev).
- Parcours e2e sur le Vue : validation à vide et messages zod identiques, mauvais mot de passe → toast "Incorrect email or password", login/logout, CRUD item complet (create/edit/delete + Cancel qui n'efface rien), pagination (page 2, page size 5→"Page 3 of 3"), création d'utilisateur admin avec checkboxes, édition de profil (Save désactivé tant que non modifié, initiales de l'avatar mises à jour), mauvais mot de passe actuel → toast "Incorrect password", signup (avec erreur "passwords don't match" puis succès), recover-password, reset-password (guard sans token → /login, token invalide → toast "Invalid token"), guards (routes protégées, guest-only, /admin refusé aux non-superusers, item "Admin" masqué), 404, mobile 390px (sidebar en Sheet 18rem qui se ferme à la navigation), tooltips en mode replié, raccourci sidebar.
- Données croisées : un item créé dans le Vue apparaît immédiatement dans le React (même backend).

### Bugs trouvés et corrigés pendant la validation

1. vee-validate n'accepte pas un schéma zod v4 brut (et @vee-validate/zod est bloqué sur zod v3) → adaptateur toTypedSchema.ts (~40 lignes, même contrat que l'officiel).
2. Placeholder/attributs perdus sur PasswordInput (attrs hérités par le div englobant au lieu de l'input) → inheritAttrs: false + v-bind="$attrs", en respectant l'ordre de précédence du spread React.
3. Menu Appearance inerte : DropdownMenuTrigger as-child perdait ses props quand SidebarMenuButton a un tooltip (racine fragment) → forward explicite des attrs sur le Primitive.
4. Sheet mobile à 16rem au lieu de 18rem : style/data-* non transmis par SheetContent/DialogContent → forward des attrs sur l'élément de contenu.

### Différences résiduelles assumées (documentées dans le README)

Pas de devtools TanStack embarquées ; pas de Biome (vue-tsc fait office de check) ; revalidation d'un champ en erreur au blur plutôt qu'à la frappe ; le no-op tabsConfig.slice(0, 3) du React est reproduit tel quel.

Les serveurs de dev tournent toujours en arrière-plan si vous voulez comparer vous-même les deux applis (5173 vs 5174) ; données de test créées : utilisateurs vuejs.user@example.com et signup.test@example.com, et le nom de l'admin est passé à "Admin Istrator".

---

Ce document explique la procédure de développement **allégée** utilisée dans ce fork, qui
remplace la procédure officielle du template (basée sur docker-compose) par un devcontainer
unique contenant le backend, le frontend et un cluster PostgreSQL de dev.

Il explique aussi *pourquoi* ça marche : d'où viennent les variables d'environnement, comment
le frontend parle au backend, et ce que fait la procédure officielle qu'il faut reproduire à
la main (l'initialisation de la base).

## Vue d'ensemble

| | Procédure officielle | Procédure allégée (ce devcontainer) |
|---|---|---|
| Orchestration | `docker compose watch` (backend, frontend, db, Traefik, adminer…) | rien — tout tourne dans le devcontainer |
| PostgreSQL | conteneur `db` | cluster local démarré par `postStartCommand` |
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

## 2. La base PostgreSQL de dev

Un cluster PostgreSQL dédié tourne *dans* le devcontainer. Il est démarré à chaque démarrage
du conteneur par le `postStartCommand` (`bash .devcontainer/postgres-start.sh`, idempotent —
relancer cette commande à la main si le backend ne peut pas se connecter).

Les données (`$PGDATA`) vivent sur le volume persistant du home : elles survivent aux rebuilds
du conteneur. Comme un rebuild tue PostgreSQL sans arrêt propre, le script détecte et supprime
un `postmaster.pid` périmé avant de démarrer (sinon `pg_ctl status` peut croire le serveur
déjà lancé si le vieux PID a été réutilisé par un autre processus).

- Connexion : base `app-fastapiapp`, utilisateur `app-fastapiapp`, `localhost:5432`,
  authentification « trust » (n'importe quel mot de passe est accepté).
- SQL interactif : `psql -h localhost -U app-fastapiapp app-fastapiapp` (raccourci : `./run-psql.sh`)
- Données et logs : `$PGDATA` et `$PGDATA/server.log` (données de dev jetables).

⚠️ **Le backend ne crée jamais les tables lui-même** : ni au démarrage, ni via un lifespan.
Le schéma est géré exclusivement par Alembic. Une base fraîche est donc vide tant qu'on n'a
pas exécuté l'initialisation ci-dessous.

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
   backend et Alembic : `POSTGRES_*`, `FIRST_SUPERUSER*`, `SECRET_KEY`, `PROJECT_NAME`, etc.
2. **`source` shell** — `.devcontainer/postgres-start.sh` source le `.env` pour connaître
   `POSTGRES_USER` / `POSTGRES_DB` lors de la création du rôle et de la base.

Le devcontainer lui-même n'injecte **aucune** variable (`devcontainer.json` n'a ni
`containerEnv` ni `--env-file`). Conséquences pratiques :

- modifier le `.env` ne demande **pas** de rebuild du conteneur — il suffit de relancer le
  processus concerné (backend, script, …) ;
- les valeurs `POSTGRES_*` du `.env` décrivent le cluster de dev local
  (`app-fastapiapp` / `app-fastapiapp` / `pass`), et non plus les valeurs d'origine du
  template pensées pour docker-compose.

Règle de précédence à garder en tête : pour pydantic-settings, une vraie variable
d'environnement gagne toujours sur le `.env`. Aucune n'est définie dans ce devcontainer,
mais si une variable `POSTGRES_*` ou autre traîne dans l'environnement (export manuel,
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
   exception `relation "user" does not exist` → HTTP 500 non géré.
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
dropdb -h localhost -U postgres app-fastapiapp
createdb -h localhost -U postgres --owner=app-fastapiapp app-fastapiapp
# puis ré-exécuter l'initialisation (section 3)
```

(`./run-reset-db.sh` fait les étapes dropdb/createdb ; l'init de la section 3 reste à lancer.)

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
                                  # le cluster local est déjà démarré
alembic upgrade head              # migrations → section 3
python app/initial_data.py        # premier superuser → section 3
```
