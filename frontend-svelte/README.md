# FastAPI Project - Frontend (SvelteKit)

Réécriture SvelteKit du frontend React (`../frontend`), fonctionnellement et
visuellement identique. Les deux frontends peuvent tourner en même temps contre
le même backend :

- React : `http://localhost:5173`
- SvelteKit : `http://localhost:5174` (ce projet)

## Stack

| Rôle | React (`frontend/`) | SvelteKit (`frontend-svelte/`) |
| --- | --- | --- |
| Framework | React 19 + Vite | Svelte 5 (runes) + SvelteKit 2 (SPA, `adapter-static`) |
| Routing | TanStack Router | Routing par fichiers SvelteKit (`src/routes`) |
| Data fetching | TanStack Query (react) | TanStack Query (`@tanstack/svelte-query` v6) |
| UI | shadcn/ui (Radix) | shadcn-svelte (bits-ui), classes alignées sur le React |
| CSS | Tailwind CSS v4 | Tailwind CSS v4 |
| Formulaires | react-hook-form + zod | helper maison (`src/lib/form.svelte.ts`) + zod |
| Toasts | sonner | svelte-sonner |
| Client API | @hey-api (legacy axios) | @hey-api (client fetch, sans React) |
| Icônes | lucide-react | @lucide/svelte |

## Développement

```bash
npm install
npm run dev          # http://localhost:5174
```

Le backend doit tourner sur `http://localhost:8000` (`VITE_API_URL` dans
`.env`). L'origine `http://localhost:5174` doit être autorisée par le backend :
`BACKEND_CORS_ORIGINS` dans le `.env` à la racine du repo.

## Régénérer le client API

Après modification du backend :

```bash
cd ../backend
python -c "import app.main; import json; print(json.dumps(app.main.app.openapi()))" > ../frontend-svelte/openapi.json
cd ../frontend-svelte
npm run generate-client
```

Le client généré (`src/lib/client/`) expose les mêmes services que le React
(`LoginService`, `UsersService`, `ItemsService`, …) mais basé sur `fetch` ; la
configuration (base URL, jeton Bearer depuis `localStorage`, transformation des
erreurs en `ApiError`) est dans `src/lib/api.ts`.

## Structure

- `src/routes/` — pages : `login`, `signup`, `recover-password`,
  `reset-password` (publiques) et le groupe `(app)` (dashboard, items, admin,
  settings) protégé par un guard dans `(app)/+layout.ts`.
- `src/lib/components/ui/` — primitives shadcn-svelte (générées, puis classes
  alignées sur celles du frontend React pour la parité visuelle).
- `src/lib/components/{admin,items,user-settings,sidebar,common,pending,form}/`
  — composants applicatifs, miroir de `frontend/src/components/`.
- `src/lib/auth.svelte.ts` — équivalent du hook `useAuth` React.
- `src/lib/theme.svelte.ts` — thème light/dark/system (clé
  `vite-ui-theme`, défaut dark), équivalent du `ThemeProvider` React.

## Build

```bash
npm run build        # SPA statique dans build/
npm run preview
npm run check        # svelte-check
```
