import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCourse } from "../context/CourseContext";

export default function VotesPage() {
  const {
    modules,
    activeModule,
    activePart,
    selectPart,
    votesFor,
    hasVoted,
    toggleVote,
  } = useCourse();
  const [scope, setScope] = useState("module");
  const navigate = useNavigate();

  const items = (scope === "all" ? modules : [activeModule])
    .flatMap((module) => module.parts.map((part) => ({ module, part })))
    .sort(
      (a, b) =>
        votesFor(b.part) - votesFor(a.part) ||
        a.part.title.localeCompare(b.part.title, "fr")
    );
  const max = Math.max(1, ...items.map(({ part }) => votesFor(part)));

  return (
    <section className="card">
      <div className="page-head">
        <div>
          <span className="pill">Participation</span>
          <h2>Quelles notions revoir ?</h2>
          <p className="muted">
            Vote pour une partie floue : le professeur voit les plus demandées.
          </p>
        </div>
        <div className="segmented" role="group" aria-label="Filtrer les votes">
          <button
            type="button"
            aria-pressed={scope === "module"}
            onClick={() => setScope("module")}
          >
            Module actif
          </button>
          <button
            type="button"
            aria-pressed={scope === "all"}
            onClick={() => setScope("all")}
          >
            Tous les modules
          </button>
        </div>
      </div>

      <ul className="rows">
        {items.map(({ module, part }) => {
          const votes = votesFor(part);
          const voted = hasVoted(part.id);
          return (
            <li
              key={part.id}
              className={part.id === activePart.id ? "row active" : "row"}
            >
              <div className="row-info">
                <span className="pill">{module.title}</span>
                <strong>{part.title}</strong>
                <div className="meter">
                  <div style={{ width: `${(votes / max) * 100}%` }} />
                </div>
                <span className="muted small">
                  {votes} vote{votes > 1 ? "s" : ""}
                </span>
              </div>
              <div className="actions">
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    selectPart(part.id);
                    navigate("/quiz");
                  }}
                >
                  Travailler
                </button>
                <button
                  type="button"
                  className={voted ? "btn selected" : "btn primary"}
                  aria-pressed={voted}
                  onClick={() => toggleVote(part.id)}
                >
                  {voted ? "✓ Voté" : "Revoir"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
