# Évasion du Musée 2046

Mini escape game de cybersécurité conçu comme un module autonome, prêt à être intégré dans l'application principale de l'équipe.

## Mission

Le système du Musée 2046 est compromis. En 25 minutes, les joueurs doivent résoudre trois énigmes et récupérer les fragments de restauration :

1. **Cryptographie** — déchiffrement d'un message avec le chiffre de César.
2. **Sécurité web** — inspection d'un commentaire HTML dans un fichier de preuve.
3. **Analyse forensique** — lecture des métadonnées d'une image PNG.

Les réponses attendues restent côté serveur. L'interface conserve localement la progression, les réponses saisies, les indices consultés et l'échéance du chronomètre. Le serveur limite également le nombre de tentatives de vérification par adresse IP.

> Les preuves et événements sont fictifs et conçus uniquement pour cette expérience pédagogique. Aucun système réel n'est ciblé.

## Technologies

- React 18 et Vite 6
- Express 4
- CSS personnalisé
- Node.js 18+ et npm

## Installation

```bash
npm install
```

## Développement

Lancer l'API et l'interface dans deux terminaux.

Terminal 1 — API Express :

```bash
npm run server
```

Terminal 2 — Vite :

```bash
npm run dev
```

Ouvrir l'URL affichée par Vite, généralement http://localhost:5173. Vite transmet les routes `/api` et `/evidence` au serveur Express sur le port 4000.

## Vérifications et production

```bash
npm test
npm run build
npm start
```

En production, Express sert le contenu de `dist/` ainsi que l'API. Le port peut être configuré avec la variable d'environnement `PORT`.

## Intégration dans l'application principale

Le dépôt reste volontairement autonome afin de faciliter le travail d'intégration. Deux approches sont possibles :

- **Intégration native (recommandée)** : reprendre le composant React de `src/main.jsx` et ses styles, puis conserver les routes Express `/api/rooms` et `/api/verify` dans le backend principal. Adapter les chemins des preuves sous `public/evidence`.
- **Déploiement séparé / iframe** : déployer ce module sur une origine dédiée et l'afficher depuis une page du projet principal. Configurer les règles de sécurité et l'URL de l'API selon l'hébergement retenu.

Le branchement réel au projet principal doit être réalisé et validé par l'équipe qui possède ce dépôt principal. Ce dépôt seul ne prétend pas effectuer cette intégration.

## Structure

```text
cyber-escape-challenge/
├── public/evidence/
│   ├── admin-source.html
│   └── invention.png
├── server/index.js
├── src/
│   ├── main.jsx
│   └── style.css
├── index.html
├── package.json
└── vite.config.js
```

Le bouton « Recommencer la mission » efface la sauvegarde locale de cette version du jeu et relance une partie neuve.
