import { Link, useNavigate } from "react-router-dom";
import { useCourse } from "../context/CourseContext";
import { CHALLENGES } from "../data/challenges";
import InteractiveIcon from "../components/InteractiveIcon";
import ProgressBar from "../components/ProgressBar";
import mascot from "../assets/robot-mascot.png";

export default function SessionPage() {
  const {
    modules,
    activeModule,
    activePart,
    selectPart,
    statsFor,
    globalStats,
    solvedCount,
    badges,
    quizPaused,
    exportSummary,
  } = useCourse();
  const navigate = useNavigate();
  const unlocked = badges.filter((b) => b.unlocked).length;

  function openModule(module) {
    const next =
      module.parts.find((part) => {
        const stats = statsFor([part]);
        return stats.answered < stats.total;
      }) || module.parts[0];
    selectPart(next.id);
    navigate("/quiz");
  }

  return (
    <>
      <section className="card hero">
        <div className="hero-text">
          <span className={quizPaused ? "pill warn" : "pill live"}>
            {quizPaused ? "Quiz en pause" : "Séance en direct"}
          </span>
          <h1>Un cours qui participe, pas un PDF qui défile</h1>
          <p className="muted">
            Reprends là où tu t'es arrêté : <strong>{activePart.title}</strong>{" "}
            ({activeModule.title}).
          </p>
          <div className="actions">
            <Link className="btn primary" to="/quiz">
              <InteractiveIcon name="sparkles" />
              Continuer le quiz
            </Link>
            <Link className="btn" to="/bug-hunt">
              <InteractiveIcon name="worm" />
              Défi Bug Hunt
            </Link>
            <Link className="btn" to="/badges">
              <InteractiveIcon name="bolt" />
              Mes badges
            </Link>
          </div>
        </div>
        <img className="hero-mascot" src={mascot} alt="" />
      </section>

      <div className="stats">
        <div className="card stat">
          <span className="muted">Progression</span>
          <strong>{globalStats.percent}%</strong>
          <ProgressBar value={globalStats.percent} label="Progression globale" />
        </div>
        <div className="card stat">
          <span className="muted">Bonnes réponses</span>
          <strong>
            {globalStats.correct}
            <small> / {globalStats.total}</small>
          </strong>
        </div>
        <div className="card stat">
          <span className="muted">Défis résolus</span>
          <strong>
            {solvedCount}
            <small> / {CHALLENGES.length}</small>
          </strong>
        </div>
        <div className="card stat">
          <span className="muted">Badges</span>
          <strong>
            {unlocked}
            <small> / {badges.length}</small>
          </strong>
        </div>
      </div>

      <div className="section-head">
        <h2>Mes modules</h2>
        <button type="button" className="btn" onClick={exportSummary}>
          Exporter mon bilan (JSON)
        </button>
      </div>

      <div className="grid">
        {modules.map((module) => {
          const stats = statsFor(module.parts);
          let action = "Commencer";
          if (stats.answered > 0) action = "Continuer";
          if (stats.answered === stats.total) action = "Revoir";
          return (
            <article key={module.id} className="card module-card">
              <h3>{module.title}</h3>
              <p className="muted small">
                {module.parts.length} parties · {stats.total} questions
              </p>
              <ProgressBar
                value={stats.percent}
                label={`Progression ${module.title}`}
              />
              <div className="module-card-foot">
                <span className="small muted">
                  {stats.answered}/{stats.total} répondues
                </span>
                <button
                  type="button"
                  className="btn primary"
                  onClick={() => openModule(module)}
                >
                  {action}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
