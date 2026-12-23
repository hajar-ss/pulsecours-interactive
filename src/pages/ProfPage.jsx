import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useCourse } from "../context/CourseContext";
import { CHALLENGES } from "../data/challenges";
import { downloadJson } from "../utils/download";

export default function ProfPage() {
  const {
    modules,
    activePart,
    selectPart,
    globalStats,
    solvedCount,
    votesFor,
    quizPaused,
    setQuizPaused,
    isProf,
  } = useCourse();
  const { openPinModal } = useOutletContext();
  const [status, setStatus] = useState("");

  if (!isProf) {
    return (
      <section className="card locked">
        <span className="badge-icon" aria-hidden="true">
          🔒
        </span>
        <h2>Espace réservé au professeur</h2>
        <p className="muted">
          Saisis le code PIN pour piloter le quiz et voir les demandes de
          révision.
        </p>
        <button type="button" className="btn primary" onClick={openPinModal}>
          Entrer le code PIN
        </button>
      </section>
    );
  }

  const ranked = modules
    .flatMap((module) =>
      module.parts.map((part) => ({
        moduleTitle: module.title,
        partId: part.id,
        partTitle: part.title,
        votes: votesFor(part),
      }))
    )
    .sort(
      (a, b) => b.votes - a.votes || a.partTitle.localeCompare(b.partTitle, "fr")
    );
  const totalVotes = ranked.reduce((sum, item) => sum + item.votes, 0);
  const successRate = globalStats.answered
    ? `${Math.round((globalStats.correct / globalStats.answered) * 100)}%`
    : "—";

  function handleExport() {
    downloadJson("coursflow-rapport-prof.json", {
      exportedAt: new Date().toISOString(),
      activePart: activePart.title,
      quizPaused,
      totalVotes,
      quiz: globalStats,
      bugHunt: { solved: solvedCount, total: CHALLENGES.length },
      partsByVotes: ranked,
    });
    setStatus("Rapport JSON téléchargé.");
  }

  return (
    <>
      <section className="card">
        <div className="page-head">
          <div>
            <span className="pill">Pilotage live</span>
            <h2>Console Professeur</h2>
            <p className="muted">
              Partie projetée : <strong>{activePart.title}</strong>
            </p>
          </div>
          <div className="actions">
            <button
              type="button"
              className={quizPaused ? "btn selected" : "btn primary"}
              onClick={() => setQuizPaused(!quizPaused)}
            >
              {quizPaused ? "▶ Reprendre le quiz" : "⏸ Mettre en pause"}
            </button>
            <button type="button" className="btn" onClick={handleExport}>
              Exporter le rapport
            </button>
          </div>
        </div>

        {status && (
          <p className="notice ok" role="status">
            {status}
          </p>
        )}
        <p className="muted small">
          Version de démonstration sans serveur : les chiffres viennent de ce
          navigateur, plus des votes d'exemple.
        </p>
      </section>

      <div className="stats">
        <div className="card stat">
          <span className="muted">État du quiz</span>
          <strong>{quizPaused ? "En pause" : "Actif"}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Votes de révision</span>
          <strong>{totalVotes}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Taux de réussite</span>
          <strong>{successRate}</strong>
        </div>
        <div className="card stat">
          <span className="muted">Bug Hunt résolus</span>
          <strong>
            {solvedCount}
            <small> / {CHALLENGES.length}</small>
          </strong>
        </div>
      </div>

      <section className="card">
        <h3>Priorités de révision</h3>
        <ul className="rows">
          {ranked.map((item, i) => (
            <li
              key={item.partId}
              className={item.partId === activePart.id ? "row active" : "row"}
            >
              <div className="row-info">
                <span className="pill">
                  #{i + 1} · {item.moduleTitle}
                </span>
                <strong>{item.partTitle}</strong>
                <span className="muted small">
                  {item.votes} vote{item.votes > 1 ? "s" : ""}
                </span>
              </div>
              <div className="actions">
                <button
                  type="button"
                  className="btn"
                  disabled={item.partId === activePart.id}
                  onClick={() => selectPart(item.partId)}
                >
                  {item.partId === activePart.id ? "Projetée" : "Projeter"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
