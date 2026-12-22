import { useMemo, useState } from "react";
import { useCourse } from "../context/CourseContext";

const BUG_HUNT_STORAGE_KEY = "pulsecours_bughunt_v1";

function readBugHuntStats() {
  try {
    const raw = localStorage.getItem(BUG_HUNT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== "object") return { solved: 0, total: 4 };
    const solved = Object.values(parsed).filter(Boolean).length;
    return { solved, total: 4 };
  } catch {
    return { solved: 0, total: 4 };
  }
}

export default function ProfPage() {
  const course = useCourse();
  const {
    modules = [],
    activeModule,
    activePart,
    reviewVotes = {},
    quizPaused: contextQuizPaused,
    toggleQuizPause,
    selectModule,
    selectPart,
  } = course || {};

  const [localPaused, setLocalPaused] = useState(false);
  const [exportStatus, setExportStatus] = useState("");

  const isPaused =
    typeof contextQuizPaused === "boolean" ? contextQuizPaused : localPaused;

  const bugHuntStats = useMemo(() => readBugHuntStats(), []);

  const rankedParts = useMemo(() => {
    const allModules = Array.isArray(modules) ? modules : [];
    const list = [];

    for (const mod of allModules) {
      for (const part of mod.parts || []) {
        const votes = Number(
          reviewVotes?.[part.id] ??
            course?.votesByPart?.[part.id] ??
            part.votes ??
            0
        );
        list.push({
          moduleId: mod.id,
          moduleTitle: mod.title,
          partId: part.id,
          partTitle: part.title,
          votes,
        });
      }
    }

    return list.sort(
      (a, b) =>
        b.votes - a.votes ||
        a.partTitle.localeCompare(b.partTitle, "fr", { sensitivity: "base" })
    );
  }, [modules, reviewVotes, course]);

  const totalVotes = useMemo(
    () => rankedParts.reduce((acc, item) => acc + item.votes, 0),
    [rankedParts]
  );

  const handleTogglePause = () => {
    if (typeof toggleQuizPause === "function") {
      toggleQuizPause();
    } else if (typeof course?.setQuizPaused === "function") {
      course.setQuizPaused(!isPaused);
    } else {
      setLocalPaused((prev) => !prev);
    }
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      activeModule: activeModule?.title || null,
      activePart: activePart?.title || null,
      quizPaused: isPaused,
      totalVotes,
      bugHunt: bugHuntStats,
      partsByVotes: rankedParts,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "pulsecours-rapport-prof.json";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setExportStatus("Rapport JSON téléchargé.");
  };

  const handleFocusPart = (moduleId, partId) => {
    if (typeof selectModule === "function") selectModule(moduleId);
    if (typeof selectPart === "function") selectPart(partId);
  };

  return (
    <section className="card prof-page">
      <div className="prof-header">
        <div>
          <span className="pill">Pilotage live</span>
          <h2>Console Professeur</h2>
          <p className="muted">
            Module actif : <strong>{activeModule?.title || "—"}</strong>
            {activePart?.title ? ` · Partie : ${activePart.title}` : ""}
          </p>
        </div>

        <div className="prof-actions">
          <button
            type="button"
            className={isPaused ? "vote-btn voted" : "vote-btn"}
            onClick={handleTogglePause}
          >
            {isPaused ? "Reprendre le Quiz" : "Mettre le Quiz en pause"}
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={handleExportJson}
          >
            Exporter JSON (Rapport)
          </button>
        </div>
      </div>

      <div className="prof-kpis">
        <div className="prof-kpi">
          <span className="muted">État du Quiz</span>
          <strong>{isPaused ? "En pause" : "Actif"}</strong>
        </div>
        <div className="prof-kpi">
          <span className="muted">Total votes révision</span>
          <strong>
            {totalVotes} {totalVotes === 1 ? "vote" : "votes"}
          </strong>
        </div>
        <div className="prof-kpi">
          <span className="muted">Bug Hunt résolus</span>
          <strong>
            {bugHuntStats.solved} / {bugHuntStats.total}
          </strong>
        </div>
      </div>

      {exportStatus && (
        <p className="bughunt-feedback ok" role="status">
          {exportStatus}
        </p>
      )}

      <div className="prof-section">
        <h3>Priorités de révision (par votes)</h3>
        <ul className="votes-list">
          {rankedParts.map((item, idx) => {
            const isCurrent = item.partId === activePart?.id;
            const voteWord = item.votes === 1 ? "vote" : "votes";

            return (
              <li
                key={`${item.moduleId}-${item.partId}`}
                className={isCurrent ? "vote-row is-active" : "vote-row"}
              >
                <div className="vote-row-info">
                  <div className="vote-badges">
                    <span className="vote-module-badge">#{idx + 1}</span>
                    <span className="vote-module-badge">
                      {item.moduleTitle}
                    </span>
                    {isCurrent && (
                      <span className="vote-current-badge">En cours</span>
                    )}
                  </div>
                  <strong className="vote-title">{item.partTitle}</strong>
                  <span className="vote-count">
                    {item.votes} {voteWord}
                  </span>
                </div>

                {(typeof selectModule === "function" ||
                  typeof selectPart === "function") && (
                  <div className="vote-row-actions">
                    <button
                      type="button"
                      className="ghost-btn"
                      onClick={() =>
                        handleFocusPart(item.moduleId, item.partId)
                      }
                    >
                      Projeter
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}