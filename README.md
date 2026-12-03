# Évasion du Musée 2046 — prototype indépendant

Mini escape game de cybersécurité conçu comme un module autonome, en attendant les critères officiels du défi 7.

## Stack
- React + Vite pour l'interface
- Express pour l'API et la validation des réponses
- CSS personnalisé, sans bibliothèque de jeu supplémentaire

## Prérequis
Node.js 18 ou plus récent et npm.

## Installation
```bash
npm install
```

## Lancer en développement
Ouvrez deux terminaux dans le dossier du projet.

Terminal 1 — interface React :
```bash
npm run dev
```

Terminal 2 — API Express :
```bash
npm run server
```

Ouvrez l'adresse affichée par Vite (généralement http://localhost:5173).

## Construire la version de production
```bash
npm run build
```

Puis servir le build avec Express :
```bash
npm start
```
L'application sera disponible sur http://localhost:4000.

## Les quatre salles
1. Cryptographie — décalage de César
2. Sécurité web — indice dans un commentaire HTML
3. Analyse forensique — métadonnées PNG
4. Analyse réseau — lecture d'un journal de connexions

Les réponses attendues sont conservées dans `server/index.js` et ne sont pas exposées par l'endpoint public des salles.

## Important avant la compétition
Ce dépôt est un prototype de préparation, pas encore une version validée du défi. Les critères officiels annoncés pour jeudi à 15:39 doivent être lus avant de figer le contenu, le parcours, le système de score et l'intégration au projet du musée. Les éléments d'enquête sont simulés et ne ciblent aucun système réel.

## Structure
```text
cyber-escape-challenge/
├── public/
│   └── evidence/
├── server/
│   └── index.js
├── src/
│   ├── main.jsx
│   └── style.css
├── index.html
├── package.json
└── vite.config.js
```
