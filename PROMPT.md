Réécris le frontend de ce template en **Vue.js**, dans un nouveau répertoire `frontend-vuejs/`, sans modifier le répertoire `frontend/` existant.

**Objectif** : une réplique fonctionnellement et visuellement identique du frontend React actuel (mêmes pages, mêmes composants, même apparence, mêmes comportements : auth, CRUD items, admin, settings, thème, toasts, validation de formulaires…).

**Contraintes** :
- Aucune dépendance à React : pas de coquille Vue.js embarquant des composants React ; tout doit être réimplémenté nativement en Vue.js.
- Tu peux remplacer les bibliothèques annexes (UI, CSS, data fetching, formulaires, icônes…) par leurs équivalents idiomatiques de l'écosystème Vue.js, à condition de préserver l'apparence et le comportement.
- Le client API doit être régénéré depuis l'OpenAPI du backend (pas de client écrit à la main ni copié du React).
- Le frontend Vue.js tourne sur un port distinct (ex. 5174) pour coexister avec le React (5173) ; adapte la config CORS du backend si nécessaire.

**Méthode de validation** : lance simultanément le backend, le frontend React et le frontend Vue.js, puis utilise le MCP Playwright pour comparer les deux applications page par page (captures d'écran) et exercer le Vue.js de bout en bout (login/logout, erreurs, CRUD, pagination, thème, guards de routes, responsive). Corrige les écarts jusqu'à parité. Vérifie aussi que les données créées dans l'un apparaissent dans l'autre (même backend).

**Livrables** : le projet `frontend-vuejs/` compilable (`check` + `build` sans erreur), un README documentant la stack choisie, les correspondances React → Vue.js et la procédure de régénération du client API, et un résumé des choix faits, des bugs corrigés et des différences résiduelles assumées.
Prends des décisions raisonnables par défaut et signale-les ; ne me sollicite que pour les choix réellement structurants.