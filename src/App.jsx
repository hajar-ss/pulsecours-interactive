import { useState } from "react";
import "./App.css";

const COURSE_PARTS = [
  { id: 1, title: "Partie 1 : Introduction & Complexité", votes: 2 },
  { id: 2, title: "Partie 2 : Structures de données", votes: 5 },
  { id: 3, title: "Partie 3 : Programmation dynamique", votes: 14 },
];

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question: "Quelle est la complexité temporelle moyenne d'une recherche dichotomique ?",
    options: ["O(n)", "O(log n)", "O(n log n)"],
    answer: 1,
  },
  {
    id: 2,
    question: "Quel principe distingue la programmation dynamique de diviser pour régner ?",
    options: [
      "La mémorisation des sous-problèmes",
      "L'absence de récursivité",
      "Le tri préalable obligatoire",
    ],
    answer: 0,
  },
];

export default function App() {
  const [role, setRole] = useState("student");
  const [parts, setParts] = useState(COURSE_PARTS);
  const [activePartId, setActivePartId] = useState(3);
  const [votedPartIds, setVotedPartIds] = useState([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [showErrorCard, setShowErrorCard] = useState(true);
  const [errorGuess, setErrorGuess] = useState("");
  const [errorSolved, setErrorSolved] = useState(false);
  const [quizLive, setQuizLive] = useState(true);

  const currentQuestion = QUIZ_QUESTIONS[quizIndex];
  const progress = Math.min(100, Math.round((answeredCount / QUIZ_QUESTIONS.length) * 100));

  const badges = [
    { label: "Premier vote", unlocked: votedPartIds.length > 0 },
    { label: "Chasseur d'erreur", unlocked: errorSolved },
    { label: "Esprit vif", unlocked: score >= 2 },
  ];

  function handleVoteReview(partId) {
    if (votedPartIds.includes(partId)) return;
    setVotedPartIds((prev) => [...prev, partId]);
    setParts((prev) =>
      prev.map((p) => (p.id === partId ? { ...p, votes: p.votes + 1 } : p))
    );
  }

  function handleAnswer(optionIdx) {
    if (selectedOption !== null || !quizLive) return;
    setSelectedOption(optionIdx);
    setAnsweredCount((c) => c + 1);
    if (optionIdx === currentQuestion.answer) {
      setScore((s) => s + 1);
    }
  }

  function handleNextQuestion() {
    setSelectedOption(null);
    setQuizIndex((prev) => (prev + 1) % QUIZ_QUESTIONS.length);
  }

  function handleExportSummary() {
    const payload = {
      project: "PulseCours",
      activePartId,
      score,
      answeredCount,
      errorSolved,
      votes: parts.map(({ id, title, votes }) => ({ id, title, votes })),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pulsecours-session.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>PulseCours</h1>
          <p className="subtitle">Un cours qui participe, pas un PDF qui défile</p>
        </div>
        <div className="role-switch">
          <button
            className={role === "student" ? "active" : ""}
            onClick={() => setRole("student")}
          >
            Mode Étudiant
          </button>
          <button
            className={role === "prof" ? "active" : ""}
            onClick={() => setRole("prof")}
          >
            Mode Prof
          </button>
        </div>
      </header>

      <section className="progress-card">
        <div className="progress-meta">
          <span>Progression de la séance</span>
          <strong>
            {progress}% · Score {score}/{QUIZ_QUESTIONS.length}
          </strong>
        </div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </section>

      {role === "prof" && (
        <section className="card prof-panel">
          <h2>Contrôle en direct (Prof)</h2>
          <div className="prof-actions">
            <button onClick={() => setQuizLive((v) => !v)}>
              {quizLive ? "Mettre le Quiz en pause" : "Lancer le Quiz Live"}
            </button>
            <button onClick={handleExportSummary}>Exporter JSON (Rapport)</button>
          </div>
          <div className="part-selector">
            {parts.map((part) => (
              <button
                key={part.id}
                className={part.id === activePartId ? "chip selected" : "chip"}
                onClick={() => setActivePartId(part.id)}
              >
                {part.title} ({part.votes} votes)
              </button>
            ))}
          </div>
        </section>
      )}

      <main className="grid">
        <section className="card">
          <div className="card-head">
            <h2>Quiz Algorithmique</h2>
            <span className="pill">{quizLive ? "En direct" : "En pause"}</span>
          </div>
          <p className="question">{currentQuestion.question}</p>
          <div className="options">
            {currentQuestion.options.map((opt, idx) => {
              let cls = "option-btn";
              if (selectedOption !== null) {
                if (idx === currentQuestion.answer) cls += " correct";
                else if (idx === selectedOption) cls += " wrong";
              }
              return (
                <button key={opt} className={cls} onClick={() => handleAnswer(idx)}>
                  {opt}
                </button>
              );
            })}
          </div>
          <div className="card-footer">
            <button onClick={handleNextQuestion}>Question suivante</button>
          </div>
        </section>

        <section className="card">
          <h2>Participation &amp; Votes</h2>
          <p className="muted">
            Partie active :{" "}
            <strong>{parts.find((p) => p.id === activePartId)?.title}</strong>
          </p>
          <ul className="vote-list">
            {parts.map((part) => (
              <li key={part.id} className="vote-row">
                <div>
                  <strong>{part.title}</strong>
                  <div className="muted">{part.votes} votes « Revoir la partie »</div>
                </div>
                <button
                  disabled={votedPartIds.includes(part.id)}
                  onClick={() => handleVoteReview(part.id)}
                >
                  {votedPartIds.includes(part.id) ? "Voté" : "Revoir la partie"}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Erreur volontaire</h2>
            <button className="link-btn" onClick={() => setShowErrorCard((v) => !v)}>
              {showErrorCard ? "Masquer" : "Afficher"}
            </button>
          </div>
          {showErrorCard && (
            <>
              <pre className="snippet">
{`for (let i = 0; i <= arr.length; i++) {
  sum += arr[i];
}`}
              </pre>
              <p className="muted">Quel est le bug caché dans cette boucle ?</p>
              <div className="inline-form">
                <input
                  value={errorGuess}
                  onChange={(e) => setErrorGuess(e.target.value)}
                  placeholder="Ex: <= au lieu de <"
                />
                <button
                  onClick={() => {
                    if (errorGuess.trim()) setErrorSolved(true);
                  }}
                >
                  Valider
                </button>
              </div>
              {errorSolved && (
                <p className="feedback">
                  Bien vu ! <code>&lt;=</code> provoque un dépassement d&apos;indice.
                </p>
              )}
            </>
          )}
        </section>

        <section className="card">
          <h2>Badges</h2>
          <div className="badges">
            {badges.map((b) => (
              <span key={b.label} className={b.unlocked ? "badge unlocked" : "badge"}>
                {b.unlocked ? "✓ " : "○ "}
                {b.label}
              </span>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}