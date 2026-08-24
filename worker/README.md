# handball-world-proxy

Petit proxy Cloudflare Worker qui appelle l'API Highlightly (données handball)
à ma place du navigateur, pour ne jamais exposer la clé API publiquement et
pour économiser le quota gratuit (100 requêtes/jour) grâce à un cache de 15
minutes.

## 1. Créer une clé API Highlightly (gratuit, sans carte bancaire)

1. Va sur https://rapidapi.com/ et crée un compte gratuit.
2. Cherche "Handball API" (Highlightly) et abonne-toi au plan **Basic (gratuit)**.
3. Récupère ta clé API (`x-rapidapi-key`) dans l'onglet "Endpoints" de l'API.

## 2. Créer un compte Cloudflare (gratuit)

1. Crée un compte sur https://dash.cloudflare.com/sign-up si tu n'en as pas déjà un.
2. Depuis ce dossier (`worker/`), installe les dépendances puis connecte-toi :

   ```
   npm install
   npx wrangler login
   ```

   Une page va s'ouvrir dans ton navigateur pour autoriser l'accès.

## 3. Configurer la clé API et déployer

```
npx wrangler secret put HIGHLIGHTLY_API_KEY
```

Colle ta clé Highlightly quand c'est demandé (elle reste stockée côté
Cloudflare, jamais dans le code ni sur GitHub).

Puis déploie :

```
npx wrangler deploy
```

Wrangler affiche l'URL du worker déployé, du type :

```
https://handball-world-proxy.<ton-sous-domaine>.workers.dev
```

## 4. Brancher le site dessus

Ouvre `../live.js` à la racine du projet et remplace la valeur de
`PROXY_BASE` par cette URL. Recommite et republie le site : la section
"Classement en direct" de la page Ligue des Champions ira chercher les
données via ce worker.

## Notes

- Le format exact des données renvoyées par Highlightly n'a pas pu être
  vérifié pendant le développement (pas de clé API disponible à ce
  moment-là) : `live.js` fait une lecture "tolérante" du JSON, mais il est
  probable qu'un petit ajustement soit nécessaire une fois les vraies
  données visibles — regarde la réponse dans l'onglet Réseau du navigateur
  si le tableau reste vide.
- Le cache est géré directement par Cloudflare (`caches.default`), aucune
  base de données n'est nécessaire.
