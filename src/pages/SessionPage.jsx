import InteractiveIcon from "../components/InteractiveIcon";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCourse } from "../context/CourseContext";

export default function SessionPage() {
  const {
    modules,
    activeModule,
    activePart,
    parts,
    partStats,
    totalQuestionsCount,
    totalScore,
    totalAnsweredCount,
    quizLive,
    badges,
    selectModule,
    selectPart,
    handleExportSummary,
  } = useCourse();

  const [modulesOpen, setModulesOpen] = useState(false);
  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;

  return (
    <section className="card session-hero">
      <div className="session-top">
        <div>
          <span className="pill">
            {quizLive ? "Séance en direct" : "En pause"}
          </span>
          <h2>Un cours qui participe, pas un PDF qui défile</h2>

          <details className="session-meta-details">
            <summary className="muted">Détails de la séance</summary>
            <p className="muted">
              Module actif : <strong>{activeModule.title}</strong> · Partie active :{" "}
              <strong>{activePart.title}</strong> · Quiz :{" "}
              <strong>{quizLive ? "En direct" : "En pause"}</strong>
            </p>
          </details>
        </div>

        <button type="button" className="ghost-btn" onClick={handleExportSummary}>
          Exporter JSON
        </button>
      </div>

      <div className="modules-drawer" data-open={modulesOpen ? "true" : "false"}>
        <button
          type="button"
          className="ghost-btn modules-drawer-toggle"
          aria-expanded={modulesOpen}
          onClick={() => setModulesOpen((prev) => !prev)}
        >
          {modulesOpen ? "Masquer les modules" : `Modules (${modules.length}) · ${activeModule.title}`}
        </button>

        <div className="modules-drawer-panel">
          <div className="part-switcher modules-strip" role="group" aria-label="Choisir le module">
            {modules.map((mod) => (
              <button
                key={mod.id}
                type="button"
                className={mod.id === activeModule.id ? "part-chip active" : "part-chip"}
                onClick={() => {
                  selectModule(mod.id);
                  setModulesOpen(false);
                }}
              >
                {mod.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="part-switcher" role="group" aria-label="Choisir la partie active">
        {parts.map((part, idx) => (
          <button
            key={part.id}
            type="button"
            className={part.id === activePart.id ? "part-chip active" : "part-chip"}
            onClick={() => selectPart(part.id)}
          >
            Partie {idx + 1}
          </button>
        ))}
      </div>

      <div className="quick-links">
        <Link className="cta-link" to="/quiz">
          <InteractiveIcon name="sparkles" size={22} title="Aller au Quiz" />
          Aller au Quiz ({partStats.answeredCount}/{partStats.total})
        </Link>
        <Link className="secondary-link" to="/votes">
          Voter « Revoir »
        </Link>
        <Link className="secondary-link" to="/bug-hunt">
          <InteractiveIcon name="worm" size={22} title="Défi Bug Hunt" />
          Défi Bug Hunt
        </Link>
        <Link className="secondary-link" to="/badges">
          <InteractiveIcon name="bolt" size={22} title="Badges" />
          Badges ({unlockedBadgesCount}/{badges.length})
        </Link>
      </div>

      <div className="session-stats">
        <div className="stat-box">
          <span className="muted">Score partie</span>
          <strong>
            {partStats.score} / {partStats.total}
          </strong>
        </div>
        <div className="stat-box">
          <span className="muted">Progression globale</span>
          <strong>
            {totalAnsweredCount} / {totalQuestionsCount} ({totalScore} pts)
          </strong>
        </div>
        <div className="stat-box">
          <span className="muted">Badges débloqués</span>
          <strong>
            {unlockedBadgesCount} / {badges.length}
          </strong>
        </div>
      </div>
    </section>
  );
}