import { QUIZ_QUESTIONS, useCourse } from "../context/CourseContext";

export default function QuizPage() {
  const {
    quizIndex,
    selectedOption,
    quizLive,
    handleAnswer,
    handleNextQuestion,
  } = useCourse();
  const question = QUIZ_QUESTIONS[quizIndex];

  return (
    <section className="card">
      <div className="card-head">
        <h2>Quiz Algorithmique</h2>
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
  );
}