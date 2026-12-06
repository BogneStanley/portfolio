# Développement et validation

Node.js 24 et npm sont nécessaires. Les dépendances sont verrouillées dans `package-lock.json`.

```sh
npm ci
npm start
```

Le serveur de développement écoute sur `http://localhost:4200`. Les contenus sont dans `src/app/data/portfolio.ts` et les captures dans `public/projects`.

```sh
npm test -- --watch=false
npm run test:seo
npm run test:deploy
npm run build
```

Le test de déploiement utilise Bash et les liens symboliques de Linux. Le build prérend les pages dans `dist/portfolio/browser`, écrit le sitemap et utilise `https://stanley-bogne.me` pour les URL publiques par défaut. Pour une autre origine HTTPS, définissez `SITE_URL` à la compilation.

```sh
SITE_URL=https://portfolio.example.com npm run build
```

Pour vérifier l’image Docker localement, démarrez Nginx depuis la racine du dépôt.

```sh
docker build -t portfolio:local .
docker run --rm --name portfolio-local -p 127.0.0.1:8080:80 portfolio:local
```

Dans un second terminal, lancez les vérifications HTTP et navigateur.

```sh
node scripts/check-http.mjs http://127.0.0.1:8080
npx playwright install chromium
npm run test:browser -- http://127.0.0.1:8080
```
