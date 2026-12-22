import { useMemo, useState } from "react";
import { useCourse } from "../context/CourseContext";

export default function VotesPage() {
  const course = useCourse();
  const {
    modules = [],
    activeModule,
    activePart,
    reviewVotes = {},
    userVotes = {},
    toggleReviewVote,
    selectModule,
    selectPart,
  } = course || {};

  const [scope, setScope] = useState("module"); // "module" | "all"

  const resolvedModule = useMemo(() => {
    if (activeModule?.parts?.length) return activeModule;
    return modules[0] || null;
  }, [modules, activeModule]);

  const resolvedPart = useMemo(() => {
    if (activePart?.title) return activePart;
    const parts = resolvedModule?.parts || [];
    if (activePart?.id) {
      return parts.find((p) => p.id === activePart.id) || parts[0] || null;
    }
    return parts[0] || null;
  }, [resolvedModule, activePart]);

  const items = useMemo(() => {
    const targetModules =
      scope === "all"
        ? modules
        : resolvedModule
        ? modules.filter((m) => m.id === resolvedModule.id)
        : modules;

    const list = [];
    for (const mod of targetModules) {
      for (const part of mod.parts || []) {
        const votes =
          reviewVotes?.[part.id] ??
          course?.votesByPart?.[part.id] ??
          part.votes ??
          0;
        const voted = Boolean(
          userVotes?.[part.id] ?? course?.myVotes?.[part.id] ?? false
        );

        list.push({
          moduleId: mod.id,
          moduleTitle: mod.title,
          partId: part.id,
          partTitle: part.title,
          votes,
          voted,
        });
      }
    }

    return list.sort(
      (a, b) =>
        b.votes - a.votes ||
        a.partTitle.localeCompare(b.partTitle, "fr", { sensitivity: "base" })
    );
  }, [modules, resolvedModule, scope, reviewVotes, userVotes, course]);

  const handleToggleVote = (partId) => {
    if (typeof toggleReviewVote === "function") {
      toggleReviewVote(partId);
    } else if (typeof course?.toggleVote === "function") {
      course.toggleVote(partId);
    }
  };

  const handleSelectModule = (moduleId) => {
    if (typeof selectModule === "function") {
      selectModule(moduleId);
    }
    setScope("module");
  };

  const handleActivatePart = (moduleId, partId) => {
    if (typeof selectModule === "function") {
      selectModule(moduleId);
    }
    if (typeof selectPart === "function") {
      selectPart(partId);
    }
  };

  return (
    <section className="card votes-page">
      <div className="votes-sticky-bar">
        <div className="votes-header">
          <div>
            <h2>Participation &amp; Votes</h2>
            <p className="muted">
              Partie active :{" "}
              <strong>{resolvedPart?.title || "Non définie"}</strong>
              {resolvedModule?.title ? ` · ${resolvedModule.title}` : ""}
            </p>
            <p className="votes-hint">
              Vote « Revoir la partie » si une notion est floue : le prof voit les
              parties les plus demandées pour les réexpliquer.
            </p>
          </div>

          <div
            className="votes-filters"
            role="group"
            aria-label="Filtrer les votes"
          >
            <button
              type="button"
              className={scope === "module" ? "part-chip active" : "part-chip"}
              onClick={() => setScope("module")}
            >
              Module actif
            </button>
            <button
              type="button"
              className={scope === "all" ? "part-chip active" : "part-chip"}
              onClick={() => setScope("all")}
            >
              Tous les modules
            </button>
          </div>
        </div>

        {modules.length > 0 && (
          <div
            className="votes-module-bar"
            role="group"
            aria-label="Changer de module"
          >
            {modules.map((mod) => (
              <button
                key={mod.id}
                type="button"
                className={
                  mod.id === resolvedModule?.id
                    ? "part-chip active"
                    : "part-chip"
                }
                onClick={() => handleSelectModule(mod.id)}
              >
                {mod.title}
              </button>
            ))}
          </div>
        )}
      </div>

      <ul className="votes-list">
        {items.map((item) => {
          const isCurrentPart = item.partId === resolvedPart?.id;
          const voteWord = item.votes === 1 ? "vote" : "votes";

          return (
            <li
              key={`${item.moduleId}-${item.partId}`}
              className={isCurrentPart ? "vote-row is-active" : "vote-row"}
            >
              <div className="vote-row-info">
                <div className="vote-badges">
                  <span className="vote-module-badge">{item.moduleTitle}</span>
                  {isCurrentPart && (
                    <span className="vote-current-badge">En cours</span>
                  )}
                </div>
                <strong className="vote-title">{item.partTitle}</strong>
                <span className="vote-count">
                  {item.votes} {voteWord} « Revoir la partie »
                </span>
              </div>

              <div className="vote-row-actions">
                {!isCurrentPart && typeof selectPart === "function" && (
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() =>
                      handleActivatePart(item.moduleId, item.partId)
                    }
                  >
                    Activer
                  </button>
                )}
                <button
                  type="button"
                  className={item.voted ? "vote-btn voted" : "vote-btn"}
                  onClick={() => handleToggleVote(item.partId)}
                >
                  {item.voted ? "Voté" : "Revoir la partie"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}