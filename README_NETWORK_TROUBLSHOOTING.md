# Dépannage réseau : « Network Error » au login dans le devcontainer

Ce document récapitule un problème rencontré le 11/07/2026 dans l'environnement de dev
(devcontainer + navigateur intégré de VS Code), la solution appliquée, et les notions
nécessaires pour la comprendre (redirection de ports, proxy Vite, CORS).

## Le problème

Symptôme : sur la page de login (`http://localhost:35573/login` dans le Simple Browser de
VS Code), toute tentative de connexion échouait avec :

```
Something went wrong!
Network Error
```

Pourtant, côté serveur, tout fonctionnait : un `curl` direct sur
`POST http://localhost:8000/api/v1/login/access-token` depuis le conteneur renvoyait bien un
JWT avec les identifiants `admin@example.com` / `changethis`.

### La cause : la redirection de ports de VS Code

Le navigateur intégré de VS Code (comme tout navigateur utilisé avec un devcontainer)
s'exécute **côté machine hôte**, pas dans le conteneur. Pour qu'il atteigne un serveur du
conteneur, VS Code crée un tunnel : « port local N sur l'hôte → port M dans le conteneur ».

VS Code essaie d'utiliser le même numéro des deux côtés (5173 → 5173), mais **si le port est
déjà occupé sur l'hôte, il en choisit un au hasard** — ici 35573 (puis 35697 après un
redémarrage : ce numéro change à chaque fois). C'est ce qui cassait le login, pour deux
raisons indépendantes :

1. **Backend injoignable.** L'application appelait le backend à l'adresse absolue
   `http://localhost:8000` (variable `VITE_API_URL`). Ce `localhost` est évalué par le
   navigateur, donc côté hôte : si le port 8000 du conteneur n'est pas redirigé vers le port
   local 8000, la requête n'aboutit nulle part → axios rapporte « Network Error ».
2. **CORS.** Même avec une redirection 8000 → 8000 correcte, la page servie depuis
   `http://localhost:35573` a cette origine-là, qui ne figure pas dans la liste blanche CORS
   du backend (`http://localhost:5173` uniquement). Le navigateur bloque alors la lecture de
   la réponse, ce qu'axios rapporte… aussi comme « Network Error ».

Autrement dit : l'application ne fonctionnait que si le navigateur la voyait exactement sur
`http://localhost:5173`, ce que la redirection de ports ne peut pas garantir.

## La solution appliquée : proxy Vite + URLs relatives

L'idée : ne plus jamais faire appeler le backend directement par le navigateur. Le navigateur
ne parle qu'à **sa propre origine** (le serveur Vite, quel que soit le port sous lequel il le
voit), et c'est le serveur Vite — qui, lui, tourne *dans* le conteneur — qui relaie les
requêtes API vers le backend.

```
Avant :
  navigateur (hôte) ──tunnel──▶ Vite :5173          (la page)
  navigateur (hôte) ──✗──▶ localhost:8000 (hôte ?)  (les appels API, cross-origin)

Après :
  navigateur (hôte) ──tunnel──▶ Vite :5173 ──proxy──▶ backend :8000
                     (page ET appels API, même origine)
```

Changements :

- **`frontend/vite.config.ts`** — ajout du proxy de dev :

  ```ts
  server: {
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
  ```

  Toute requête reçue par le serveur Vite dont le chemin commence par `/api` est relayée
  vers `http://localhost:8000` (résolu dans le conteneur, où le backend écoute vraiment).

- **`frontend/.env`** — `VITE_API_URL=` (vide). Le client API généré construit ses URLs comme
  `${OpenAPI.BASE}/api/v1/...` ; avec une base vide, les URLs deviennent relatives
  (`/api/v1/...`) et le navigateur les résout par rapport à l'origine de la page, quelle
  qu'elle soit (`localhost:5173`, `localhost:35697`, …).

- **`frontend/src/main.tsx`** — `OpenAPI.BASE = import.meta.env.VITE_API_URL || ""` (repli
  sur chaîne vide si la variable est absente).

- **`frontend/tests/utils/privateApi.ts`** — les tests Playwright s'exécutent sous Node, pas
  dans un navigateur : une URL relative n'y a pas de sens. Repli sur
  `http://localhost:8000` quand `VITE_API_URL` est vide.

Vérification effectuée : un relais TCP a été monté sur un port arbitraire (35697 → 5173) pour
simuler la redirection aléatoire de VS Code, puis un login complet a été réalisé dans un
navigateur headless via `http://localhost:35697/login` → redirection vers le Dashboard, sans
erreur. Le frontend est donc désormais indépendant du numéro de port.

Note : ce proxy n'existe qu'en dev (`vite dev`). En production, le template d'origine sert le
frontend compilé et le backend derrière Traefik sur des (sous-)domaines distincts, et
`VITE_API_URL` est alors renseigné au build avec l'URL publique de l'API — le mécanisme CORS
décrit plus bas redevient nécessaire dans ce cas.

## Tutoriel : le proxy de dev de Vite

Le serveur de dev de Vite (`npm run dev`) sert les fichiers du frontend, mais il peut aussi
jouer les intermédiaires HTTP. L'option [`server.proxy`](https://vite.dev/config/server-options#server-proxy)
associe des préfixes de chemin à des serveurs cibles :

```ts
server: {
  proxy: {
    // forme courte : préfixe → cible
    "/api": "http://localhost:8000",

    // forme longue, avec options
    "/api": {
      target: "http://localhost:8000",
      changeOrigin: true,   // réécrit l'en-tête Host avec celui de la cible
      rewrite: (path) => path.replace(/^\/api/, ""),  // pour retirer le préfixe (pas utile ici)
    },
  },
},
```

Points clés :

- Le proxy s'exécute **côté serveur Vite** (ici : dans le conteneur). Le navigateur ne voit
  qu'une seule origine ; il ignore totalement l'existence du backend.
- Ici, pas de `rewrite` : le backend expose déjà ses routes sous `/api/v1/...`
  (`API_V1_STR`), le chemin est transmis tel quel.
- Requête même origine ⇒ **le CORS ne s'applique pas du tout** (voir ci-dessous).
- C'est un outil de dev uniquement : `vite build` produit des fichiers statiques, sans
  serveur ; en production ce rôle revient à un reverse proxy (Nginx, Traefik, …) ou à des
  appels cross-origin autorisés par CORS.

## Tutoriel : CORS en deux mots

Le **CORS** (Cross-Origin Resource Sharing) est un mécanisme de sécurité *des navigateurs*
(curl ou Node n'y sont pas soumis). Une **origine** = schéma + hôte + **port** :
`http://localhost:5173` et `http://localhost:35573` sont deux origines différentes.

Par défaut, le JavaScript d'une page ne peut pas lire la réponse d'une requête émise vers une
autre origine — c'est la *same-origin policy*, qui empêche un site malveillant d'exploiter
vos sessions ouvertes sur d'autres sites. Le CORS est la soupape : le **serveur** peut
déclarer explicitement quelles origines étrangères ont le droit de lire ses réponses, via des
en-têtes comme :

```
Access-Control-Allow-Origin: http://localhost:5173
```

Concrètement, quand la page `http://localhost:35573` appelle `http://localhost:8000` :

1. Le navigateur envoie la requête avec `Origin: http://localhost:35573` (précédée d'une
   requête *preflight* `OPTIONS` pour les cas non triviaux — méthode `POST` avec JSON,
   en-tête `Authorization`, etc.).
2. Le backend répond, mais son `Access-Control-Allow-Origin` ne mentionne pas cette origine.
3. Le navigateur **bloque la lecture de la réponse** par le JavaScript. Axios ne voit ni
   statut ni corps — juste un échec, d'où le générique « Network Error » (le même que pour
   un serveur injoignable, ce qui rend le diagnostic confus).

Côté backend (AdonisJS), c'est le middleware CORS configuré dans `backend/config/cors.ts`
qui émet ces en-têtes, avec la liste d'origines `allCorsOrigins()` construite dans
`backend/app/services/settings.ts` à partir de `BACKEND_CORS_ORIGINS` + `FRONTEND_HOST` (fichier
`.env` à la racine). Avec le proxy Vite, ce mécanisme n'est plus sollicité en dev ; il reste
en place pour la production.

## Comment l'ancienne version (sans proxy) était censée fonctionner

Le template d'origine suppose que le navigateur voit le frontend et le backend **exactement**
aux adresses prévues — ce qui est le cas hors devcontainer (les deux serveurs tournent sur
votre machine) ou quand la redirection de ports préserve les numéros (5173 → 5173,
8000 → 8000) :

1. Le navigateur charge la page depuis `http://localhost:5173` (origine de la page).
2. `main.tsx` configure le client API généré avec `OpenAPI.BASE = VITE_API_URL`
   (`http://localhost:8000`, lu dans `frontend/.env` au build/démarrage de Vite).
3. Chaque appel API est donc une requête **cross-origin** de `http://localhost:5173` vers
   `http://localhost:8000`.
4. Le backend l'autorise parce que `http://localhost:5173` figure dans sa liste CORS
   (`FRONTEND_HOST` / `BACKEND_CORS_ORIGINS` dans le `.env` racine) : le navigateur voit
   `Access-Control-Allow-Origin: http://localhost:5173` et laisse le JavaScript lire la
   réponse.

Ce schéma reproduit fidèlement la topologie de production (frontend et API sur des origines
distinctes, CORS explicite) — c'est sa force. Sa fragilité en devcontainer : les deux numéros
de port doivent survivre tels quels à la redirection VS Code. Si 5173 est occupé côté hôte,
l'origine de la page change et le CORS bloque ; si 8000 n'est pas redirigé à l'identique, le
backend est injoignable. Les deux cas produisent le même « Network Error » — c'est
précisément ce qui est arrivé, et ce que le proxy Vite élimine.
