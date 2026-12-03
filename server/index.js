import express from "express";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import crypto from "node:crypto";
import { existsSync } from "node:fs";

const app = express();
const PORT = process.env.PORT || 4000;
const verificationAttempts = new Map();
const MAX_ATTEMPTS_PER_WINDOW = 20;
const ATTEMPT_WINDOW_MS = 60_000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

app.use(express.json({ limit: "20kb" }));

// Les réponses attendues restent côté serveur : elles ne sont jamais envoyées
// au navigateur dans /api/rooms.
const rooms = [
  {
    id: "crypto",
    era: "2006 — 2015",
    category: "CRYPTOGRAPHIE",
    title: "Le message de l'inventeur",
    icon: "⌁",
    description: "Un inventeur a laissé un message chiffré avant la fermeture de cette salle. Retrouvez le mot caché pour récupérer le premier fragment.",
    artifactTitle: "Transmission interceptée",
    artifact: "PXVHH",
    artifactLabel: "Message chiffré (alphabet latin)",
    instructions: "Le message a été chiffré avec un décalage de César. Chaque lettre a avancé de 3 positions dans l'alphabet. Décodez-le pour trouver le mot-clé.",
    hint: "Pour déchiffrer, reculez chaque lettre de trois positions. Exemple : D devient A.",
    answer: "MUSEE",
    fragment: "FRAGMENT 01 · MUSEE"
  },
  {
    id: "web",
    era: "2016 — 2025",
    category: "SÉCURITÉ WEB",
    title: "Le terminal de l'administration",
    icon: "⌘",
    description: "Le compte administrateur du musée est verrouillé. Une note a été dissimulée dans le code source de la page d'archive.",
    artifactTitle: "Page d'administration — copie locale",
    artifact: "admin-source.html",
    artifactLabel: "Fichier d'indice à ouvrir",
    instructions: "Ouvrez le fichier d'indice fourni dans public/evidence/admin-source.html (ou cliquez sur « Voir le fichier »). Inspectez son code source et trouvez le mot-clé demandé.",
    hint: "Dans le fichier HTML, cherchez un commentaire qui commence par <!-- et se termine par -->.",
    answer: "ARCHIVES",
    fragment: "FRAGMENT 02 · ARCHIVES"
  },
  {
    id: "forensics",
    era: "2026 — 2035",
    category: "ANALYSE FORENSIQUE",
    title: "La photographie altérée",
    icon: "▧",
    description: "Une photographie d'une invention a été récupérée. L'image semble normale, mais ses métadonnées contiennent une trace.",
    artifactTitle: "Photo de l'invention n°2046",
    artifact: "invention.png",
    artifactLabel: "Image à examiner",
    instructions: "Téléchargez l'image et examinez ses métadonnées. Cherchez le champ Description pour retrouver le mot-clé.",
    hint: "Les métadonnées sont des informations attachées au fichier. Essayez un outil de lecture des métadonnées PNG, par exemple ExifTool.",
    answer: "MEMOIRE",
    fragment: "FRAGMENT 03 · MEMOIRE"
  },
  {
    id: "network",
    era: "2036 — 2046",
    category: "SÉCURITÉ RÉSEAU",
    title: "L'intrusion dans la passerelle",
    icon: "⌁",
    description: "Une exportation non autorisée a été détectée dans les journaux du musée. Identifiez l'adresse IP de la machine suspecte.",
    artifactTitle: "Journal réseau — 3 décembre 2046",
    artifact: "network.log",
    artifactLabel: "Journal de connexions à analyser",
    instructions: "Ouvrez le journal complet et repérez l'adresse IP associée aux alertes MALWARE_BEACON et UNAUTHORIZED_EXPORT. Saisissez cette adresse IP.",
    hint: "Comparez les lignes WARN et ALERT : la même adresse IP apparaît dans les deux événements suspects.",
    answer: "10.24.46.99",
    fragment: "FRAGMENT 04 · RÉSEAU"
  }
];

const publicRooms = rooms.map(({ answer, fragment, ...room }) => room);

app.get("/api/rooms", (_req, res) => res.json({ rooms: publicRooms }));

app.post("/api/verify", (req, res) => {
  const now = Date.now();
  const clientKey = req.ip || req.socket.remoteAddress || "unknown";
  const previous = verificationAttempts.get(clientKey);
  const bucket = !previous || now - previous.startedAt >= ATTEMPT_WINDOW_MS
    ? { startedAt: now, count: 0 }
    : previous;
  if (bucket.count >= MAX_ATTEMPTS_PER_WINDOW) {
    return res.status(429).json({ ok: false, message: "Trop de tentatives. Réessayez dans une minute." });
  }
  bucket.count += 1;
  verificationAttempts.set(clientKey, bucket);

  const { roomId, answer } = req.body ?? {};
  const room = rooms.find((item) => item.id === roomId);
  if (!room || typeof answer !== "string" || answer.length > 120) {
    return res.status(400).json({ ok: false, message: "Requête invalide." });
  }

  const normalize = (value) => value.trim().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/\s+/g, "");
  const submitted = Buffer.from(normalize(answer));
  const expected = Buffer.from(normalize(room.answer));
  const correct = submitted.length === expected.length &&
    crypto.timingSafeEqual(submitted, expected);

  if (!correct) {
    return res.json({ ok: true, correct: false, message: "Ce n'est pas encore ça. Examinez les indices et réessayez." });
  }

  return res.json({ ok: true, correct: true, fragment: room.fragment, message: "Bonne réponse. Fragment récupéré !" });
});

app.get("/evidence/network.log", (_req, res) => {
  res.type("text/plain").send(
`2046-12-03T01:14:02Z INFO 10.24.46.12  -> museum-gateway  AUTH_OK
2046-12-03T01:14:08Z INFO 10.24.46.18  -> archive-db      READ
2046-12-03T01:14:13Z WARN 10.24.46.99  -> archive-db      MALWARE_BEACON
2046-12-03T01:14:14Z ALERT 10.24.46.99 -> archive-db      UNAUTHORIZED_EXPORT
2046-12-03T01:14:19Z INFO 10.24.46.21  -> museum-gateway  LOGOUT
`
  );
});

if (process.env.NODE_ENV === "production" || existsSync(path.join(projectRoot, "dist"))) {
  app.use(express.static(path.join(projectRoot, "dist")));
  app.get("*", (_req, res) => res.sendFile(path.join(projectRoot, "dist", "index.html")));
}

export { app };

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  app.listen(PORT, () => {
    console.log(`Musée 2046 API ready at http://localhost:${PORT}`);
  });
}