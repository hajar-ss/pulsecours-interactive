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

  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;

  return (
    <section className="card session-hero">
      <div className="session-top">
        <div>
          <span className="pill">
            {quizLive ? "Séance en direct" : "En pause"}
          </span>
          <h2>Un cours qui participe, pas un PDF qui défile</h2>
          <p className="muted">
            Module actif : <strong>{activeModule.title}</strong> · Partie active :{" "}
            <strong>{activePart.title}</strong> · Quiz :{" "}
            <strong>{quizLive ? "En direct" : "En pause"}</strong>
          </p>
        </div>

        <button type="button" className="ghost-btn" onClick={handleExportSummary}>
          Exporter JSON
        </button>
      </div>

      <div className="part-switcher" role="group" aria-label="Choisir le module">
        {modules.map((mod) => (
          <button
            key={mod.id}
            type="button"
            className={mod.id === activeModule.id ? "part-chip active" : "part-chip"}
            onClick={() => selectModule(mod.id)}
          >
            {mod.title}
          </button>
        ))}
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
          Aller au Quiz ({partStats.answeredCount}/{partStats.total})
        </Link>
        <Link className="secondary-link" to="/votes">
          Voter « Revoir »
        </Link>
        <Link className="secondary-link" to="/bug-hunt">
          Défi Bug Hunt
        </Link>
        <Link className="secondary-link" to="/badges">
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