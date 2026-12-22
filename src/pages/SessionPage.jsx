import { Link } from "react-router-dom";
import { COURSE_PARTS, QUIZ_QUESTIONS, useCourse } from "../context/CourseContext";

export default function SessionPage() {
  const {
    activePartId,
    setActivePartId,
    quizLive,
    score,
    answeredCount,
    badges,
    handleExportSummary,
  } = useCourse();

  const activePart =
    COURSE_PARTS.find((p) => p.id === activePartId) || COURSE_PARTS[0];
  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;

  return (
    <section className="card session-hero">
      <div className="session-top">
        <div>
          <span className="pill">{quizLive ? "Séance en direct" : "En pause"}</span>
          <h2>Un cours qui participe, pas un PDF qui défile</h2>
          <p className="muted">
            Partie active : <strong>{activePart.title}</strong> · Quiz :{" "}
            <strong>{quizLive ? "En direct" : "En pause"}</strong>
          </p>
        </div>

        <button type="button" className="ghost-btn" onClick={handleExportSummary}>
          Exporter JSON
        </button>
      </div>

      <div className="part-switcher" role="group" aria-label="Choisir la partie active">
        {COURSE_PARTS.map((part) => (
          <button
            key={part.id}
            type="button"
            className={part.id === activePartId ? "part-chip active" : "part-chip"}
            onClick={() => setActivePartId(part.id)}
          >
            Partie {part.id}
          </button>
        ))}
      </div>

      <div className="quick-links">
        <Link className="cta-link" to="/quiz">
          Aller au Quiz ({answeredCount}/{QUIZ_QUESTIONS.length})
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
          <span className="muted">Score actuel</span>
          <strong>
            {score} / {QUIZ_QUESTIONS.length}
          </strong>
        </div>
        <div className="stat-box">
          <span className="muted">Questions traitées</span>
          <strong>
            {answeredCount} / {QUIZ_QUESTIONS.length}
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