# FastAPI Template — Frontend Vue.js

Réplique **fonctionnellement et visuellement identique** du frontend React
(`frontend/`) de ce template, réimplémentée nativement en **Vue 3**. Aucune
dépendance à React : mêmes pages, mêmes composants, même apparence (mêmes
classes Tailwind), mêmes comportements (auth, CRUD items, admin, settings,
thème, toasts, validation de formulaires, guards de routes, responsive).

Les deux frontends consomment le même backend et peuvent tourner en parallèle :

- React : `http://localhost:5173`
- Vue : `http://localhost:5174`

## Démarrage

```bash
cd frontend-vuejs
npm install
npm run dev        # http://localhost:5174 (port fixe, strictPort)
```

Le backend doit tourner sur `http://localhost:8000` (voir `VITE_API_URL` dans
`.env`) et autoriser l'origine `http://localhost:5174` — déjà ajoutée à
`BACKEND_CORS_ORIGINS` dans le `.env` à la racine du repo.

Scripts :

| Script                    | Rôle                                              |
| ------------------------- | ------------------------------------------------- |
| `npm run dev`             | Serveur de dev Vite (HMR) sur le port 5174        |
| `npm run check`           | Type-check complet (`vue-tsc`)                    |
| `npm run build`           | Type-check + build de production (`dist/`)        |
| `npm run preview`         | Sert le build de production                       |
| `npm run generate-client` | Régénère `src/client/` depuis `openapi.json`      |

## Stack et correspondances React → Vue

| Rôle                  | React (`frontend/`)                         | Vue (`frontend-vuejs/`)                                | Notes |
| --------------------- | ------------------------------------------- | ------------------------------------------------------ | ----- |
| Framework             | React 19                                    | Vue 3.5 (`<script setup>` + TypeScript)                | |
| Build                 | Vite + `@vitejs/plugin-react-swc`           | Vite + `@vitejs/plugin-vue`                            | |
| Routage               | TanStack Router (file-based, `beforeLoad`)  | Vue Router 4 (`beforeEach` / `beforeEnter`, `meta`)    | Guards : auth, guest-only, superuser, token de reset ; titres de pages via `meta.title` + `afterEach` |
| Data fetching         | TanStack Query (React)                      | **TanStack Query (Vue)** — `@tanstack/vue-query`       | Même API v5 : `QueryCache`/`MutationCache` avec `onError` global 401/403 → purge du token + redirection `/login` |
| Tableaux              | TanStack Table (React)                      | **TanStack Table (Vue)** — `@tanstack/vue-table`       | Même `DataTable` générique (pagination client, page size 5/10/25/50) |
| Formulaires           | react-hook-form (`mode: "onBlur"`)          | **vee-validate 4** (`useForm` + `<Field>`)             | Triggers configurés dans `main.ts` pour coller au mode `onBlur` |
| Validation            | zod v4 + `@hookform/resolvers`              | zod v4 + adaptateur maison `src/lib/toTypedSchema.ts`  | `@vee-validate/zod` ne supporte que zod v3 ; l'adaptateur (~40 lignes) implémente l'interface `TypedSchema` de vee-validate |
| Primitives UI         | Radix UI (via shadcn/ui)                    | **reka-ui** v2 (port Vue de Radix, base de shadcn-vue) | Composants `src/components/ui/*` portés à la main avec les **classes Tailwind copiées telles quelles** du React |
| Styling               | Tailwind CSS v4 + tw-animate-css            | Identique (le `src/index.css` est copié à l'octet près)| Seules les variables CSS `--radix-*` deviennent `--reka-*` |
| Icônes                | lucide-react + react-icons (FA, footer)     | lucide-vue-next ; icônes FA du footer inlinées en SVG (`Common/socialIcons.ts`) | Mêmes tracés vectoriels, pas de pack d'icônes supplémentaire |
| Toasts                | sonner                                      | **vue-sonner** v2                                      | Même wrapper `ui/sonner` (thème, richColors, closeButton, icônes lucide) |
| Thème                 | ThemeProvider maison (context React)        | Composable singleton `src/composables/useTheme.ts`     | Même clé localStorage `vite-ui-theme`, défaut `dark`, suivi du thème système, classe `dark`/`light` sur `<html>` |
| Client API            | `@hey-api/openapi-ts` (legacy/axios, services classes) | **Identique** — mêmes versions, même config     | Le code généré est indépendant du framework ; il est régénéré, pas copié (sortie byte-identique) |
| Error boundary racine | `errorComponent` TanStack Router            | `onErrorCaptured` + `router.onError` dans `App.vue`    | Toute erreur de rendu/navigation affiche `ErrorComponent` plein écran |

Correspondance des fichiers (sélection) :

| React                                   | Vue                                        |
| --------------------------------------- | ------------------------------------------ |
| `src/routes/__root.tsx`                 | `src/App.vue` + `src/router/index.ts`      |
| `src/routes/_layout.tsx`                | `src/layouts/MainLayout.vue`               |
| `src/routes/login.tsx`, `signup.tsx`, … | `src/pages/Login.vue`, `Signup.vue`, …     |
| `src/routes/_layout/items.tsx`, …       | `src/pages/Items.vue`, `Admin.vue`, …      |
| `src/hooks/useAuth.ts`, …               | `src/composables/useAuth.ts`, …            |
| `src/components/{Admin,Items,Common,Pending,Sidebar,UserSettings}/*` | mêmes dossiers, mêmes noms (`.vue`) |
| `src/components/ui/*.tsx`               | `src/components/ui/<nom>/*.vue` + `index.ts` (imports `@/components/ui/<nom>` inchangés) |
| `src/theme-provider.tsx`                | `src/composables/useTheme.ts`              |
| `src/utils.ts`, `src/lib/utils.ts`      | identiques                                 |

## Régénération du client API

Le client `src/client/` est **généré** depuis le schéma OpenAPI du backend
(jamais édité à la main). Pour le régénérer après une modification du
backend :

```bash
# 1. Exporter le schéma OpenAPI du backend (depuis la racine du repo)
cd backend
python -c "import app.main, json; print(json.dumps(app.main.app.openapi()))" > ../frontend-vuejs/openapi.json

# 2. Regénérer le client
cd ../frontend-vuejs
npm run generate-client
```

La configuration (`openapi-ts.config.ts`) est identique à celle du frontend
React : plugin `legacy/axios`, SDK en classes (`ItemsService`,
`UsersService`, …) avec les mêmes noms de méthodes. `OpenAPI.BASE` et
`OpenAPI.TOKEN` sont câblés dans `src/main.ts`.

(Équivalent du script racine `scripts/generate-client.sh` utilisé pour le
frontend React.)

## Différences résiduelles assumées

- **Devtools** : le React embarque TanStack Router/Query Devtools (boutons
  flottants en dev). Le Vue n'embarque pas d'équivalent — utilisez le
  Vue Devtools du navigateur.
- **Lint** : pas de Biome ici (support Vue SFC incomplet) ; `npm run check`
  (vue-tsc) tient lieu de garde-fou. Le formatage suit les conventions du
  projet React (double quotes, sans point-virgule).
- **Validation "à la frappe"** : react-hook-form revalide un champ en erreur à
  chaque frappe (`reValidateMode: onChange`) ; vee-validate revalide au blur /
  change. Les messages apparaissent aux mêmes moments (blur, submit), seule la
  disparition d'une erreur en cours de correction peut attendre le blur.
- **`tabsConfig.slice(0, 3)`** dans Settings (no-op hérité du React sur 3
  onglets) : reproduit tel quel pour rester iso.
- Le state d'ouverture de la sidebar est persisté dans le même cookie
  `sidebar_state` — partagé entre les deux apps sur `localhost` (même origine
  cookie), ce qui est cohérent puisque c'est aussi le comportement entre
  onglets du React.
