import { useState } from "react";
import { useCourse } from "../context/CourseContext";
import { CHALLENGES } from "../data/challenges";
import ProgressBar from "../components/ProgressBar";

export default function BugHuntPage() {
  const { solvedMap, solvedCount, solveChallenge, resetChallenges } =
    useCourse();
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const challenge = CHALLENGES[index];
  const isSolved = Boolean(solvedMap[challenge.id]);

  function open(nextIndex) {
    setIndex(nextIndex);
    setAnswer("");
    setShowHint(false);
    setFeedback(null);
  }

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = answer.trim();
    if (!trimmed) {
      setFeedback({ ok: false, text: "Écris le bug ou la correction avant de valider." });
    } else if (challenge.patterns.some((rx) => rx.test(trimmed))) {
      solveChallenge(challenge.id);
      setFeedback({ ok: true, text: `Bravo ! ${challenge.explanation}` });
    } else {
      setFeedback({
        ok: false,
        text: "Pas encore. Relis le code ou affiche l'indice.",
      });
    }
  }

  return (
    <section className="card">
      <div className="page-head">
        <div>
          <span className="pill">Erreur volontaire</span>
          <h2>Défi Bug Hunt</h2>
          <p className="muted">
            {solvedCount} / {CHALLENGES.length} défis résolus
          </p>
        </div>
      </div>
      <ProgressBar
        value={Math.round((solvedCount / CHALLENGES.length) * 100)}
        label="Défis résolus"
      />

      <div className="chips" role="group" aria-label="Choisir un défi">
        {CHALLENGES.map((item, i) => (
          <button
            key={item.id}
            type="button"
            className={i === index ? "chip active" : "chip"}
            aria-pressed={i === index}
            onClick={() => open(i)}
          >
            {solvedMap[item.id] ? "✓ " : ""}
            {item.title}
          </button>
        ))}
      </div>

      <div className="stack">
        <div className="actions">
          <span className="pill">{challenge.moduleHint}</span>
          {isSolved && <span className="pill live">Résolu</span>}
        </div>

        <pre className="code">
          <code>{challenge.snippet}</code>
        </pre>

        <strong>{challenge.question}</strong>

        <form className="inline-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="input"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Décris le bug ou écris la correction…"
            aria-label="Réponse au bug"
          />
          <button type="submit" className="btn primary">
            Valider
          </button>
        </form>

        {showHint && <p className="notice">Indice : {challenge.hint}</p>}
        {feedback && (
          <p className={feedback.ok ? "notice ok" : "notice err"} role="status">
            {feedback.text}
          </p>
        )}

        <div className="actions">
          <button
            type="button"
            className="btn"
            onClick={() => setShowHint((shown) => !shown)}
          >
            {showHint ? "Masquer l'indice" : "Indice"}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => open((index + 1) % CHALLENGES.length)}
          >
            Défi suivant →
          </button>
          {solvedCount > 0 && (
            <button
              type="button"
              className="btn"
              onClick={() => {
                resetChallenges();
                open(index);
              }}
            >
              Réinitialiser
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
