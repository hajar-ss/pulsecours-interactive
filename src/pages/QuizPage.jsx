import RobotMascot from "../components/RobotMascot";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useCourse } from "../context/CourseContext";

export default function QuizPage() {
  const {
    modules,
    activeModule,
    activePart,
    partQuestions,
    partStats,
    quizIndex,
    selectedOption,
    answeredMap,
    quizLive,
    selectModule,
    selectPart,
    handleAnswer,
    handlePrevQuestion,
    handleNextQuestion,
    handleResetQuiz,
  } = useCourse();

  const [quizFinished, setQuizFinished] = useState(false);
  const question = partQuestions[quizIndex];
  const savedRecord = question ? answeredMap[question.id] : null;
  const effectiveOption = selectedOption ?? savedRecord?.optionIdx ?? null;
  const isLastQuestion = quizIndex === partQuestions.length - 1;
  const percentage = Math.round(
    (partStats.score / Math.max(1, partStats.total)) * 100
  );
  const verdict =
    partStats.score === partStats.total ? "Score parfait !" : "Bon travail !";

  const hasAnswered = effectiveOption !== null && question;
  const isCorrect = hasAnswered && effectiveOption === question.answer;
  const mascotMood = isCorrect ? "happy" : quizLive ? "wink" : "idle";

  function onReset() {
    setQuizFinished(false);
    handleResetQuiz();
  }

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h2>
            {activeModule.title} — {activePart.title}
          </h2>
          <p className="muted">
            Question {quizIndex + 1} / {partQuestions.length} · Score partie :{" "}
            {partStats.score} / {partStats.total}
          </p>
        </div>

        <div className="quiz-head-right">
          <RobotMascot
            mood={mascotMood}
            label="Coach Quiz CoursFlow"
          />
          <span className="pill">{quizLive ? "En direct" : "En pause"}</span>
        </div>
      </div>

      <div className="part-switcher">
        {modules.map((m) => (
          <button
            key={m.id}
            type="button"
            className={m.id === activeModule.id ? "part-chip active" : "part-chip"}
            onClick={() => {
              setQuizFinished(false);
              selectModule(m.id);
            }}
          >
            {m.title}
          </button>
        ))}
      </div>

      <div className="part-switcher">
        {activeModule.parts.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            className={p.id === activePart.id ? "part-chip active" : "part-chip"}
            onClick={() => {
              setQuizFinished(false);
              selectPart(p.id);
            }}
          >
            Partie {idx + 1}
          </button>
        ))}
      </div>

      <p className="question">{question.question}</p>

      <div className="options">
        {question.options.map((opt, idx) => {
          let cls = "option-btn";
          if (effectiveOption !== null) {
            if (idx === question.answer) cls += " correct";
            else if (idx === effectiveOption) cls += " wrong";
          }
          return (
            <button
              key={opt}
              className={cls}
              disabled={effectiveOption !== null || !quizLive}
              onClick={() => handleAnswer(idx)}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {hasAnswered && (
        <p className={isCorrect ? "feedback ok" : "feedback warn"}>
          {isCorrect
            ? "Réponse correcte — bien joué !"
            : `Pas tout à fait. La bonne réponse est : ${question.options[question.answer]}.`}
        </p>
      )}

      <div className="card-footer">
        <button
          type="button"
          onClick={() => {
            setQuizFinished(false);
            handlePrevQuestion();
          }}
        >
          Question précédente
        </button>

        {!isLastQuestion ? (
          <button
            type="button"
            onClick={() => {
              setQuizFinished(false);
              handleNextQuestion();
            }}
          >
            Question suivante
          </button>
        ) : (
          <button type="button" onClick={() => setQuizFinished(true)}>
            Terminer
          </button>
        )}

        <button type="button" onClick={onReset}>
          Réinitialiser la partie
        </button>
      </div>

      {quizFinished && (
        <div className="quiz-summary">
          <p className="feedback">
            Partie terminée — Score : {partStats.score} / {partStats.total} (
            {percentage}%) · {partStats.answeredCount} réponses enregistrées ·{" "}
            {verdict}
          </p>
          <div className="quick-links">
            <Link className="cta-link" to="/votes">
              Passer aux Votes →
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}