# Tâche demandée (prompt d'origine)

> Écris une nouvelle version du Frontend de ce template où React doit être remplacé par SvelteKit.
> L'apparance et les fonctionnalités de l'application et de ses composants doit être conservé.
> N'hésite pas à remplacer les bibliothèques annexes (framework CSS, etc.) du frontend par d'autres si s'intègrent mieux à Svelte.
> Écris le nouveau frontend dans un nouveau répertoire, sans modifier le répertoire `frontend`.
> Assure-toi de pouvoir lancer simultanément le frontend React et le frontend Svelte dans ton environnement de développement et de pouvoir visualiser (et utiliser) les deux frontends avec le MCP Playwright. Garder l'ancien au côté du nouveau et pouvoir utiliser les eux simultanément via Playwright te permettra de t'assurer que ta nouvelle implémentation (Svelte) est fonctionnellement et visuellement identique à l'ancienne (React).
> Le frontend Svelte ne doit pas dépendre de React (ne fait pas une simple coquille svelte avec des composants react dedans).
> Dis moi si tu as besoin de plus d'information ou de plus d'orientation dans les choix à prendre.

# Tâche demandée (prompt amélioré par Claude)

> Réécris le frontend de ce template en **SvelteKit**, dans un nouveau répertoire `frontend-svelte/`, sans modifier le répertoire `frontend/` existant.
>
> **Objectif** : une réplique fonctionnellement et visuellement identique du frontend React actuel (mêmes pages, mêmes composants, même apparence, mêmes comportements : auth, CRUD items, admin, settings, thème, toasts, validation de formulaires…).
>
> **Contraintes** :
> - Aucune dépendance à React : pas de coquille Svelte embarquant des composants React ; tout doit être réimplémenté nativement en Svelte.
> - Tu peux remplacer les bibliothèques annexes (UI, CSS, data fetching, formulaires, icônes…) par leurs équivalents idiomatiques de l'écosystème Svelte, à condition de préserver l'apparence et le comportement.
> - Le client API doit être régénéré depuis l'OpenAPI du backend (pas de client écrit à la main ni copié du React).
> - Le frontend Svelte tourne sur un port distinct (ex. 5174) pour coexister avec le React (5173) ; adapte la config CORS du backend si nécessaire.
>
> **Méthode de validation** : lance simultanément le backend, le frontend React et le frontend Svelte, puis utilise le MCP Playwright pour comparer les deux applications page par page (captures d'écran) et exercer le Svelte de bout en bout (login/logout, erreurs, CRUD, pagination, thème, guards de routes, responsive). Corrige les écarts jusqu'à parité. Vérifie aussi que les données créées dans l'un apparaissent dans l'autre (même backend).
>
> **Livrables** : le projet `frontend-svelte/` compilable (`check` + `build` sans erreur), un README documentant la stack choisie, les correspondances React → Svelte et la procédure de régénération du client API, et un résumé des choix faits, des bugs corrigés et des différences résiduelles assumées.
>
> Prends des décisions raisonnables par défaut et signale-les ; ne me sollicite que pour les choix réellement structurants.

# Ce qui a été fait

Nouveau répertoire frontend-svelte/ — le répertoire frontend/ n'a pas été touché. Stack choisie pour s'intégrer nativement à Svelte, sans aucune dépendance React :

- **Svelte 5 (runes) + SvelteKit 2** en mode SPA pur (adapter-static + fallback, ssr = false), même comportement que le SPA React (guards basés sur localStorage).
- **shadcn-svelte** (bits-ui) + **Tailwind CSS v4** : j'ai généré les composants via le CLI (preset « Vega », le look shadcn/ui classique) puis aligné leurs classes sur celles du repo React (button, input, badge, table, tabs, dialog, dropdown, select, checkbox, sidebar, skeleton…) pour une parité pixel.
- **TanStack Query v6 pour Svelte** (createQuery/createMutation), avec la même gestion globale 401/403 → purge du token + redirection /login.
- **Client API régénéré** depuis l'OpenAPI du backend avec @hey-api/openapi-ts (client fetch) : mêmes services (LoginService.loginAccessToken, UsersService.readUserMe, …), token Bearer injecté depuis localStorage, erreurs converties en ApiError (src/lib/api.ts).
- **svelte-sonner** pour les toasts, @lucide/svelte pour les icônes, zod + un petit helper de formulaire (form.svelte.ts) reproduisant le comportement react-hook-form (validation au blur, revalidation live, messages identiques).
- Toutes les pages : login, signup, recover/reset-password, dashboard, items, admin, settings (3 onglets dont danger zone), sidebar repliable en mode icônes, thème light/dark/system (défaut dark, clé vite-ui-theme, logo commuté), footer avec les mêmes icônes sociales, pages 404/erreur, DataTable avec pagination identique (« Showing X to Y of Z entries », « Rows per page », 4 boutons de navigation).

Seule modification hors de frontend-svelte/ : ajout de http://localhost:5174 à BACKEND_CORS_ORIGINS dans le .env racine (nécessaire pour que le backend accepte le nouveau frontend).

# Vérification via Playwright (les deux frontends en parallèle)

Backend (8000), React (5173) et Svelte (5174) tournent simultanément — je les ai laissés lancés. J'ai comparé des captures des deux apps (login, dashboard, items, admin, settings — quasi indiscernables) et exercé le Svelte de bout en bout : login/logout, mauvais mot de passe (toast « Incorrect email or password »), création/édition/suppression d'items avec invalidation, pagination sur 13 items, création d'utilisateur avec checkboxes, signup avec redirection, validation de formulaires, thème clair/sombre, sidebar repliée, guard de route (accès sans token → /login). Les données créées côté Svelte apparaissent bien dans l'admin React (même backend). Trois vrais bugs ont été trouvés et corrigés en cours de route (variants CSS data-* manquants dans app.css, attribut data-active rendu même à false, CORS).

# Points à connaître

- npm run check et npm run build passent. Client régénérable via npm run generate-client (procédure dans le README).
- En dev, la console Svelte affiche des warnings derived_inert bénins à la fermeture des dropdowns (interne bits-ui/svelte-query, dev uniquement, rien en build).
- Deux micro-différences assumées : le bouton de fermeture des dialogs est un bouton ghost shadcn-svelte (X en haut à droite, comme le React mais légèrement plus grand), et l'e2e Playwright du repo (frontend/tests) n'a pas été porté.

Si tu veux, je peux ensuite porter la suite de tests Playwright e2e du frontend React vers le Svelte, ou faire une passe responsive/mobile (sheet de la sidebar).

# Ajustements post-livraison

- **TypeScript épinglé à `^5.9.3` dans `frontend-svelte/package.json`** (au lieu du 6.x posé
  par le scaffold) : `@hey-api/openapi-ts@0.73` exige TS ^5.5, et le contournement initial
  (`--legacy-peer-deps`) faisait échouer tout `npm install` propre. Désormais `npm install`
  passe sans aucun flag.
- **`node_modules` indépendants pour chaque frontend.** Le `package.json` racine (hérité du
  template upstream) déclarait `workspaces: ["frontend"]`, ce qui hissait les dépendances du
  frontend React dans un `node_modules/` à la racine du repo. Ce champ a été supprimé :
  chaque frontend a maintenant son `node_modules/` et son `package-lock.json` locaux, et il
  n'y a plus de `node_modules` racine. Effets de bord assumés : les scripts bun du
  `package.json` racine (`bun run --filter frontend …`) et `scripts/generate-client.sh` ne
  fonctionnent plus tels quels (ils ne fonctionnaient déjà pas ici, bun n'étant pas installé),
  et le `bun.lock` racine est obsolète.
- **`postCreateCommand` du devcontainer** : installe désormais les dépendances des **deux**
  frontends — un rebuild du conteneur ne laisse plus `frontend-svelte/` sans `node_modules`.

---

# JDHP-WORKFLOW.md — Workflow de dev simplifié (sans docker-compose)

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

Des processus indépendants, à lancer chacun dans son terminal (le backend, plus le ou les
frontends dont on a besoin — les deux frontends sont équivalents et peuvent tourner en même
temps) :

```bash
cd backend && fastapi dev app/main.py --port 8000    # raccourci : ./run-backend.sh
```

```bash
cd frontend && npm run dev                           # raccourci : ./run-frontend-react.sh
```

```bash
cd frontend-svelte && npm run dev                    # raccourci : ./run-frontend-svelte.sh
```

- Backend : http://localhost:8000 — API sous `/api/v1/*`, doc Swagger sur `/docs`.
- Frontend React : http://localhost:5173
- Frontend SvelteKit : http://localhost:5174
- Tous rechargent automatiquement à la modification des fichiers (watch `fastapi dev`,
  HMR Vite) ; inutile de les redémarrer après une édition.

Les dépendances (pip, node_modules) sont installées une fois pour toutes par le
`postCreateCommand` du devcontainer. Chaque frontend a son propre `node_modules/` et son
propre `package-lock.json` (pas de workspace npm, pas de `node_modules` à la racine —
voir « Ajustements post-livraison » plus haut).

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

Ce sont les identifiants à utiliser sur http://localhost:5173/login (React) ou
http://localhost:5174/login (SvelteKit).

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

Cas à part : `frontend/.env` et `frontend-svelte/.env` (`VITE_API_URL`) sont lus par Vite,
indépendamment de tout ça (voir section 5).

## 5. Comment le frontend parle au backend

Il n'y a **aucun proxy** (ni Traefik, ni proxy Vite) : le navigateur appelle directement le
backend.

- `frontend/.env` et `frontend-svelte/.env` définissent `VITE_API_URL=http://localhost:8000`.
- Côté React, `frontend/src/main.tsx` fait `OpenAPI.BASE = import.meta.env.VITE_API_URL` ;
  côté Svelte, c'est `frontend-svelte/src/lib/api.ts` (`client.setConfig({ baseUrl: ... })`).
  Toutes les requêtes des clients générés partent vers `http://localhost:8000/api/v1/...`.
- C'est du cross-origin (`:5173`/`:5174` → `:8000`), autorisé par la config CORS du backend :
  `FRONTEND_HOST` (par défaut `http://localhost:5173`) et les entrées de
  `BACKEND_CORS_ORIGINS` (qui inclut `http://localhost:5174` dans ce fork) forment les
  origines autorisées.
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
3. Comme la requête est cross-origin, le navigateur bloque la réponse : axios (React) la
   rapporte comme « Network Error », fetch (Svelte) comme « Failed to fetch », au lieu
   d'un 500. Même symptôme si l'origine du frontend manque dans `BACKEND_CORS_ORIGINS`
   (cas du Svelte sur `:5174` avant l'ajout dans le `.env`).

Remède : l'initialisation de la section 3.

### Vérifications rapides

```bash
# Backend vivant (sans DB) — garder le slash final, sinon redirection 307 :
curl http://localhost:8000/api/v1/utils/health-check/

# Backend + DB initialisée (retourne un JWT) :
curl -X POST http://localhost:8000/api/v1/login/access-token \
     -d "username=admin@example.com&password=changethis"

# Frontends (coquille HTML servie par Vite, pas de SSR) :
curl http://localhost:5173/    # React
curl http://localhost:5174/    # SvelteKit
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
