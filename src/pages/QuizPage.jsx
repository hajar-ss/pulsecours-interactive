import { useState } from "react";
import { Link } from "react-router-dom";
import { QUIZ_QUESTIONS, useCourse } from "../context/CourseContext";

export default function QuizPage() {
  const {
    quizIndex,
    selectedOption,
    score,
    answeredCount,
    quizLive,
    handleAnswer,
    handlePrevQuestion,
    handleNextQuestion,
    handleResetQuiz,
  } = useCourse();

  const [quizFinished, setQuizFinished] = useState(false);
  const question = QUIZ_QUESTIONS[quizIndex];
  const isLastQuestion = quizIndex === QUIZ_QUESTIONS.length - 1;

  function onReset() {
    setQuizFinished(false);
    handleResetQuiz();
  }

  function onNext() {
    setQuizFinished(false);
    handleNextQuestion();
  }

  function onPrev() {
    setQuizFinished(false);
    handlePrevQuestion();
  }

  return (
    <section className="card">
      <div className="card-head">
        <div>
          <h2>Quiz Algorithmique</h2>
          <p className="muted">
            Question {quizIndex + 1} / {QUIZ_QUESTIONS.length}
          </p>
        </div>
        <span className="pill">{quizLive ? "En direct" : "En pause"}</span>
      </div>

      <p className="question">{question.question}</p>

      <div className="options">
        {question.options.map((opt, idx) => {
          let cls = "option-btn";
          if (selectedOption !== null) {
            if (idx === question.answer) cls += " correct";
            else if (idx === selectedOption) cls += " wrong";
          }
          return (
            <button
              key={opt}
              className={cls}
              disabled={selectedOption !== null || !quizLive}
              onClick={() => handleAnswer(idx)}
            >
              {opt}
            </button>
          );
        })}
      </div>

      <div className="card-footer">
        <button type="button" onClick={onPrev}>
          Question précédente
        </button>
        <button type="button" onClick={onNext}>
          Question suivante
        </button>
        {isLastQuestion && (
          <button type="button" onClick={() => setQuizFinished(true)}>
            Terminer
          </button>
        )}
        <button type="button" onClick={onReset}>
          Réinitialiser
        </button>
      </div>

      {quizFinished && (
        <div className="quiz-summary">
          <p className="feedback">
            Quiz terminé — Score : {score} / {QUIZ_QUESTIONS.length} (
            {answeredCount} réponses enregistrées).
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