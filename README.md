# Évasion du Musée 2046 — Cyber Escape Challenge

Un mini-jeu d'évasion numérique immersif conçu pour le défi **Cyber Escape Challenge** d'AMAN Technologies — Nuit de l'Info 2026.

## Concept et objectif

Le Musée 2046 subit une intrusion. Les archives numériques sont verrouillées et trois fragments de restauration ont été dispersés dans des preuves numériques. Le joueur dispose de **25 minutes** pour enquêter, résoudre les énigmes et restaurer la mémoire du musée.

Le parcours couvre trois domaines de cybersécurité :

1. **Cryptographie** — déchiffrer un message avec le chiffre de César.
2. **Web Security** — analyser le code source HTML et découvrir un indice dissimulé.
3. **Digital Forensics** — examiner les métadonnées d'une image PNG pour retrouver une trace.

Chaque énigme fournit une preuve exploitable, un indice progressif et une validation côté serveur. Les réponses attendues ne sont pas exposées par l'API publique.

## Expérience de jeu

- Interface immersive en français, responsive sur mobile et ordinateur.
- Chronomètre de mission de 25 minutes, conservé lors d'un rechargement.
- Sauvegarde locale de la progression, des réponses, des tentatives et des indices.
- Barre de progression, fragments récupérés et écran final avec score.
- Indices utilisables une seule fois par salle ; ils réduisent le score final.
- Vérification serveur et limitation des tentatives pour éviter les essais automatisés.
- Tests automatisés des trois réponses attendues, des réponses incorrectes et des requêtes invalides.
- Parcours clavier, états de focus visibles et prise en compte de la préférence de réduction des animations.

Le score est un indicateur ludique côté client ; il ne constitue pas un système de classement sécurisé contre la triche.

## Technologies

- React 18
- Vite 6
- Express 4
- Node.js 20 recommandé (Node.js 18+ minimum)

## Installation

```bash
npm install
```

## Lancement en développement

Ouvrir deux terminaux à la racine du projet.

Terminal 1 — API Express :

```bash
npm run server
```

Terminal 2 — interface Vite :

```bash
npm run dev
```

Ouvrir l'adresse indiquée par Vite, généralement http://localhost:5173. L'interface utilise le proxy Vite pour transmettre les appels `/api` vers le serveur Express sur le port 4000. Les fichiers de preuve du dossier `public/evidence` sont servis par Vite.

## Tests et build

```bash
npm test
npm run build
```

Pour servir le build de production avec Express :

```bash
npm start
```

La variable d'environnement `PORT` permet de configurer le port HTTP.

## Structure du projet

```text
cyber-escape-challenge/
├── .github/workflows/ci.yml
├── public/evidence/
│   ├── admin-source.html
│   └── invention.png
├── server/index.js
├── src/
│   ├── main.jsx
│   └── style.css
├── tests/api.test.js
├── index.html
├── package.json
└── vite.config.js
```

## Correspondance avec le défi officiel

Le défi officiel demande une section « Cyber Escape Challenge » intégrée directement dans l'application principale, une mission avec deux ou trois énigmes, et une vérification des réponses. Le jeu doit être lié au contexte de l'application principale et ne doit pas être développé comme une application indépendante. Ce dépôt fournit le module de jeu à intégrer, son interface, ses preuves, son API, ses tests et sa documentation.

**Étape d'intégration d'équipe encore nécessaire :** ajouter une section « Cyber Escape Challenge » dans le code de l'application principale, intégrer le mini-jeu à son parcours et adapter le scénario au contexte de cette application. Le dépôt de l'application principale n'étant pas celui-ci et n'ayant pas été fourni, cette intégration ne peut pas être déclarée terminée dans ce dépôt autonome.

## Sécurité et cadre pédagogique

Toutes les preuves et adresses utilisées dans le scénario sont fictives. Le jeu est une simulation pédagogique ; il ne cible aucun système réel. Les réponses sont vérifiées côté serveur et les données de progression sont stockées localement dans le navigateur.
