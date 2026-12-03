import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const SESSION_KEY = "musee2046-session-v2";
function readSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "{}"); }
  catch { return {}; }
}

function App() {
  const [saved] = useState(readSession);
  const [rooms, setRooms] = useState([]);
  const [active, setActive] = useState(null);
  const [answers, setAnswers] = useState(saved.answers || {});
  const [solved, setSolved] = useState(saved.solved || {});
  const [hints, setHints] = useState(saved.hints || {});
  const [attempts, setAttempts] = useState(saved.attempts || {});
  const [feedback, setFeedback] = useState({});
  const [started, setStarted] = useState(Boolean(saved.deadline));
  const [deadline, setDeadline] = useState(saved.deadline || null);
  const [seconds, setSeconds] = useState(() => saved.deadline ? Math.max(0, Math.ceil((saved.deadline - Date.now()) / 1000)) : 25 * 60);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/rooms")
      .then((r) => r.json())
      .then((data) => setRooms(data.rooms || []))
      .catch(() => setFeedback({ global: "Impossible de joindre le serveur. Vérifiez que l'API Express fonctionne." }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!deadline || seconds <= 0 || complete) return;
    const tick = () => setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [deadline, seconds <= 0, complete]);

  useEffect(() => {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify({ answers, solved, hints, attempts, deadline })); }
    catch { /* Storage may be unavailable; the current session can still continue. */ }
  }, [answers, solved, hints, attempts, deadline]);

  const complete = rooms.length > 0 && rooms.every((room) => solved[room.id]);
  const expired = Boolean(deadline) && seconds <= 0 && !complete;
  const solvedCount = rooms.filter((room) => Boolean(solved[room.id])).length;
  const hintsUsed = Object.values(hints).filter(Boolean).length;
  const attemptsUsed = Object.values(attempts).reduce((total, count) => total + count, 0);
  const finalScore = Math.max(0, 3000 - hintsUsed * 250 - attemptsUsed * 50 + seconds * 2);
  const progress = rooms.length ? Math.round((solvedCount / rooms.length) * 100) : 0;
  const timeLabel = useMemo(() => {
    const m = String(Math.floor(seconds / 60)).padStart(2, "0");
    const s = String(seconds % 60).padStart(2, "0");
    return `${m}:${s}`;
  }, [seconds]);

  async function submitAnswer(room) {
    if (expired) {
      setFeedback((old) => ({ ...old, [room.id]: "Temps écoulé. La mission est terminée." }));
      return;
    }
    const answer = answers[room.id] || "";
    if (!answer.trim()) {
      setFeedback((old) => ({ ...old, [room.id]: "Saisissez d'abord votre réponse." }));
      return;
    }
    setAttempts((old) => ({ ...old, [room.id]: (old[room.id] || 0) + 1 }));
    setFeedback((old) => ({ ...old, [room.id]: "Vérification…" }));
    try {
      const response = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId: room.id, answer })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || "Erreur serveur.");
      if (result.correct) {
        setSolved((old) => ({ ...old, [room.id]: result.fragment }));
        setFeedback((old) => ({ ...old, [room.id]: result.message }));
      } else {
        setFeedback((old) => ({ ...old, [room.id]: result.message || "Réponse incorrecte." }));
      }
    } catch {
      setFeedback((old) => ({ ...old, [room.id]: "Erreur de connexion au serveur." }));
    }
  }

  function openRoom(room) {
    setActive(room);
    if (!started) {
      const firstDeadline = Date.now() + 25 * 60 * 1000;
      setDeadline(firstDeadline);
      setSeconds(25 * 60);
      setStarted(true);
    }
  }

  function restartMission() {
    localStorage.removeItem(SESSION_KEY);
    window.location.reload();
  }

  if (loading) return <main className="loading-screen"><div className="loader" /><p>Initialisation des archives…</p></main>;

  return (
    <div className="app-shell">
      <div className="ambient ambient-one" /><div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand" href="#"><span className="brand-mark">M</span><span>MUSÉE<span className="brand-light"> // 2046</span></span></a>
        <div className="top-status"><span className="status-dot" /> ARCHIVES EN DANGER</div>
        <div className="top-right">PROTOCOLE D'URGENCE <span>v.04.6</span></div>
      </header>

      <main className="main-content">
        <section className="hero">
          <div className="eyebrow"><span className="eyebrow-line" /> MISSION DE RESTAURATION NUMÉRIQUE</div>
          <h1>ÉVASION DU<br /><em>MUSÉE 2046</em></h1>
          <p className="hero-copy">Le système est compromis. Quatre époques, quatre énigmes.<br className="desktop-break" /> Sauvez la mémoire du musée avant l'effacement total.</p>
          <div className="hero-meta">
            <div><span className="meta-label">NIVEAU DE MENACE</span><strong className="danger">CRITIQUE</strong></div>
            <div><span className="meta-label">ÉNIGMES</span><strong>04 SALLES</strong></div>
            <div><span className="meta-label">TEMPS RESTANT</span><strong className={seconds < 300 ? "danger" : ""}>{timeLabel}</strong></div>
          </div>
        </section>

        <section className="mission-panel">
          <div className="mission-icon">⌬</div>
          <div className="mission-text"><span className="section-kicker">BRIEFING DE MISSION</span><p>Un virus a verrouillé les archives du musée et menace d'effacer les souvenirs de l'humanité. Explorez les quatre salles, résolvez les défis de cybersécurité et récupérez les fragments de la clé de restauration.</p></div>
          <div className="progress-box"><strong>{solvedCount}<small>/{rooms.length}</small></strong><span>FRAGMENTS</span><div className="progress-track" role="progressbar" aria-label="Progression de la mission" aria-valuemin="0" aria-valuemax="100" aria-valuenow={progress}><i style={{ width: `${progress}%` }} /></div></div>
        </section>

        {feedback.global && <div className="global-error">{feedback.global}</div>}

        {complete ? (
          <section className="success-screen">
            <div className="success-symbol">✦</div><div className="section-kicker">PROTOCOLE RESTAURÉ</div>
            <h2>LES ARCHIVES<br /><em>SONT SAUVÉES.</em></h2>
            <p>Vous avez récupéré les quatre fragments et restauré la mémoire du Musée 2046.</p>
            <div className="score-panel"><span>SCORE DE MISSION</span><strong>{finalScore.toLocaleString("fr-FR")} <small>PTS</small></strong><p>{hintsUsed} indice(s) utilisé(s) · {attemptsUsed} tentative(s) · {timeLabel} restantes</p></div>
            <div className="final-fragments">{rooms.map((r) => <span key={r.id}>{solved[r.id]}</span>)}</div>
            <button className="button button-primary" onClick={restartMission}>RECOMMENCER LA MISSION ↗</button>
          </section>
        ) : (
          <>
            <div className="section-heading"><div><span className="section-kicker">PARCOURS TEMPOREL</span><h2>Les quatre salles</h2></div><span className="heading-note">SÉLECTIONNEZ UNE SALLE POUR ENQUÊTER</span></div>
            <section className="room-grid">
              {rooms.map((room, index) => (
                <button className={`room-card ${solved[room.id] ? "room-solved" : ""} ${active?.id === room.id ? "room-active" : ""}`} key={room.id} onClick={() => openRoom(room)}>
                  <div className="room-card-top"><span className="room-number">0{index + 1} / 04</span><span className="room-icon">{solved[room.id] ? "✓" : room.icon}</span></div>
                  <span className="room-era">{room.era}</span><span className="room-title">{room.title}</span><span className="room-category">{room.category}</span>
                  <span className="room-bottom"><span>{solved[room.id] ? "FRAGMENT RÉCUPÉRÉ" : "ENTRER DANS LA SALLE"}</span><b>{solved[room.id] ? "✓" : "↗"}</b></span>
                </button>
              ))}
            </section>
          </>
        )}

        {active && !complete && (
          <section className="challenge-panel" key={active.id}>
            <div className="challenge-header"><div><span className="section-kicker">{active.era} · {active.category}</span><h2>{active.title}</h2></div><button className="close-button" onClick={() => setActive(null)}>FERMER ×</button></div>
            <p className="challenge-description">{active.description}</p>
            <div className="artifact">
              <div className="artifact-head"><span>▣ &nbsp; {active.artifactTitle}</span><span className="artifact-live">PIÈCE À EXAMINER</span></div>
              {active.id === "crypto" ? <div className="cipher-text">{active.artifact}</div> :
                active.id === "web" ? <div className="artifact-file"><span>〈/〉</span><div><strong>admin-source.html</strong><small>Fichier HTML · indice dans le code source</small></div><a href="/evidence/admin-source.html" target="_blank" rel="noreferrer">VOIR LE FICHIER ↗</a></div> :
                active.id === "forensics" ? <div className="artifact-file"><span>▧</span><div><strong>invention.png</strong><small>Image PNG · métadonnées à examiner</small></div><a href="/evidence/invention.png" download>TÉLÉCHARGER ↧</a></div> :
                <div className="log-preview"><pre>{`01:14:02 INFO  10.24.46.12  AUTH_OK\n01:14:08 INFO  10.24.46.18  READ\n01:14:13 WARN  10.24.46.99  MALWARE_BEACON\n01:14:14 ALERT 10.24.46.99  UNAUTHORIZED_EXPORT`}</pre><a href="/evidence/network.log" target="_blank" rel="noreferrer">OUVRIR LE JOURNAL COMPLET ↗</a></div>}
            </div>
            <p className="challenge-instructions">{active.instructions}</p>
            {solved[active.id] ? <div className="solved-message">✓ {solved[active.id]}</div> : expired ? (
              <div className="expired-message" role="alert">TEMPS ÉCOULÉ — Les réponses ne sont plus acceptées. Vous pouvez recommencer la mission.</div>
            ) : (
              <div className="answer-area">
                <label htmlFor="answer">VOTRE RÉPONSE</label>
                <div className="answer-row"><input id="answer" value={answers[active.id] || ""} onChange={(e) => setAnswers((old) => ({ ...old, [active.id]: e.target.value }))} onKeyDown={(e) => e.key === "Enter" && submitAnswer(active)} placeholder="Entrez le mot-clé ou l'adresse IP…" autoComplete="off" /><button className="button button-primary" onClick={() => submitAnswer(active)}>VALIDER ↗</button></div>
                {feedback[active.id] && <p className={`feedback ${feedback[active.id].startsWith("Bonne") ? "feedback-good" : ""}`}>{feedback[active.id]}</p>}
                <button className="hint-button" disabled={Boolean(hints[active.id])} onClick={() => setHints((old) => ({ ...old, [active.id]: true }))}>{hints[active.id] ? "✓ INDICE UTILISÉ" : "＋ DEMANDER UN INDICE"}</button>
                {hints[active.id] && <div className="hint-box"><span>INDICE D'ENQUÊTE</span>{active.hint}</div>}
              </div>
            )}
          </section>
        )}
        <footer className="footer"><span>© MUSÉE 2046 · SIMULATION DE CYBERSÉCURITÉ</span><span>UN SEUL OBJECTIF : SAUVER LA MÉMOIRE.</span></footer>
      </main>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);