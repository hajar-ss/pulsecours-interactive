import { QUIZ_QUESTIONS, useCourse } from "../context/CourseContext";

export default function QuizPage() {
  const {
    quizIndex,
    selectedOption,
    quizLive,
    handleAnswer,
    handlePrevQuestion,
    handleNextQuestion,
    handleResetQuiz,
  } = useCourse();

  const question = QUIZ_QUESTIONS[quizIndex];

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
        <button type="button" onClick={handlePrevQuestion}>
          Question précédente
        </button>
        <button type="button" onClick={handleNextQuestion}>
          Question suivante
        </button>
        <button type="button" onClick={handleResetQuiz}>
          Réinitialiser
        </button>
      </div>
    </section>
  );
}