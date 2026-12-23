import { useCourse } from "../context/CourseContext";
import ProgressBar from "../components/ProgressBar";

export default function BadgesPage() {
  const { badges } = useCourse();
  const unlocked = badges.filter((b) => b.unlocked).length;

  return (
    <section className="card">
      <div className="page-head">
        <div>
          <span className="pill">Gamification</span>
          <h2>Badges de participation</h2>
          <p className="muted">
            {unlocked} / {badges.length} badges débloqués
          </p>
        </div>
      </div>

      <div className="grid">
        {badges.map((badge) => (
          <article
            key={badge.id}
            className={badge.unlocked ? "badge-card unlocked" : "badge-card"}
          >
            <span className="badge-icon" aria-hidden="true">
              {badge.icon}
            </span>
            <h3>{badge.title}</h3>
            <p className="muted small">{badge.condition}</p>
            <ProgressBar
              value={Math.round((badge.current / badge.target) * 100)}
              label={`Avancement ${badge.title}`}
            />
            <span className="small">
              {badge.unlocked
                ? "✓ Débloqué"
                : `${badge.current} / ${badge.target}`}
            </span>
          </article>
        ))}
      </div>
    </section>
  );
}
