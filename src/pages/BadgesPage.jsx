import { useEffect, useMemo, useState } from "react";
import { useCourse } from "../context/CourseContext";

const BUG_HUNT_STORAGE_KEY = "pulsecours_bughunt_v1";

function readBugHuntSolvedCount() {
  try {
    const raw = localStorage.getItem(BUG_HUNT_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    if (!parsed || typeof parsed !== "object") return 0;
    return Object.values(parsed).filter(Boolean).length;
  } catch {
    return 0;
  }
}

export default function BadgesPage() {
  const course = useCourse();
  const [bugHuntSolvedCount, setBugHuntSolvedCount] = useState(
    readBugHuntSolvedCount
  );

  useEffect(() => {
    const syncStorage = () => setBugHuntSolvedCount(readBugHuntSolvedCount());
    window.addEventListener("storage", syncStorage);
    window.addEventListener("focus", syncStorage);
    return () => {
      window.removeEventListener("storage", syncStorage);
      window.removeEventListener("focus", syncStorage);
    };
  }, []);

  const voteCount = useMemo(() => {
    const map = course?.userVotes || course?.myVotes || {};
    const directVotes = Object.values(map).filter(Boolean).length;
    if (directVotes > 0) return directVotes;
    const totals = Object.values(course?.reviewVotes || {});
    return totals.some((n) => Number(n) > 0) ? 1 : 0;
  }, [course]);

  const quizScore = useMemo(() => {
    const rawScore =
      course?.score ?? course?.quizScore ?? course?.correctAnswers ?? 0;
    return Number(rawScore) || 0;
  }, [course]);

  const unlockedFromContext = useMemo(() => {
    const raw = course?.unlockedBadges || course?.badges || [];
    if (Array.isArray(raw)) return new Set(raw);
    if (raw && typeof raw === "object") {
      return new Set(
        Object.entries(raw)
          .filter(([, val]) => Boolean(val))
          .map(([key]) => key)
      );
    }
    return new Set();
  }, [course]);

  const badges = useMemo(() => {
    const items = [
      {
        id: "first-vote",
        title: "Premier vote",
        icon: "🗳️",
        condition: "Voter sur au moins une partie à revoir dans Votes.",
        unlocked:
          unlockedFromContext.has("first-vote") ||
          unlockedFromContext.has("premier-vote") ||
          voteCount > 0,
        progressLabel: `${voteCount} vote${voteCount === 1 ? "" : "s"}`,
      },
      {
        id: "bug-hunter",
        title: "Chasseur d'erreur",
        icon: "🐛",
        condition: "Résoudre au moins un défi dans Bug Hunt.",
        unlocked:
          unlockedFromContext.has("bug-hunter") || bugHuntSolvedCount > 0,
        progressLabel: `${bugHuntSolvedCount} / 4 défi${
          bugHuntSolvedCount === 1 ? "" : "s"
        }`,
      },
      {
        id: "sharp-mind",
        title: "Esprit vif",
        icon: "⚡",
        condition: "Valider au moins une bonne réponse dans Quiz.",
        unlocked:
          unlockedFromContext.has("sharp-mind") ||
          unlockedFromContext.has("esprit-vif") ||
          quizScore > 0,
        progressLabel: `Score : ${quizScore}`,
      },
    ];
    return items;
  }, [unlockedFromContext, voteCount, bugHuntSolvedCount, quizScore]);

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <section className="card badges-page">
      <div className="badges-header">
        <div>
          <span className="pill">Gamification</span>
          <h2>Badges de participation</h2>
          <p className="muted">
            Débloque des badges en participant aux votes, aux défis de code et
            aux quiz.
          </p>
        </div>

        <div className="badges-summary">
          <strong>
            {unlockedCount} / {badges.length}
          </strong>
          <span className="muted">badges débloqués</span>
        </div>
      </div>

      <div className="badges-grid">
        {badges.map((badge) => (
          <article
            key={badge.id}
            className={badge.unlocked ? "badge-card unlocked" : "badge-card"}
          >
            <div className="badge-card-top">
              <span className="badge-icon" aria-hidden="true">
                {badge.icon}
              </span>
              <span
                className={
                  badge.unlocked
                    ? "badge-status is-unlocked"
                    : "badge-status is-locked"
                }
              >
                {badge.unlocked ? "✓ Débloqué" : "○ Verrouillé"}
              </span>
            </div>

            <h3 className="badge-title">{badge.title}</h3>
            <p className="badge-condition">{badge.condition}</p>
            <span className="badge-progress">{badge.progressLabel}</span>
          </article>
        ))}
      </div>
    </section>
  );
}