import { useState } from "react";
import { Link } from "react-router-dom";
import { useCourse } from "../context/CourseContext";
import RobotMascot from "../components/RobotMascot";
import { shuffledIndexes } from "../utils/shuffle";

const LETTERS = "ABCDEF";

export default function QuizPage() {
  const { activePart } = useCourse();
  // La clé réinitialise la position du quiz à chaque changement de partie.
  return <PartQuiz key={activePart.id} part={activePart} />;
}

function PartQuiz({ part }) {
  const {
    activeModule,
    answeredMap,
    answerQuestion,
    resetPart,
    selectPart,
    statsFor,
    quizPaused,
    hasVoted,
    toggleVote,
  } = useCourse();

  const [index, setIndex] = useState(() => {
    const firstOpen = part.questions.findIndex((q) => !answeredMap[q.id]);
    return firstOpen === -1 ? 0 : firstOpen;
  });
  const [finished, setFinished] = useState(false);

  const question = part.questions[index];
  const record = answeredMap[question.id];
  const stats = statsFor([part]);
  const isLast = index === part.questions.length - 1;
  const nextPart =
    activeModule.parts[activeModule.parts.findIndex((p) => p.id === part.id) + 1];

  let mood = quizPaused ? "idle" : "wink";
  if (record?.correct) mood = "happy";

  function goTo(nextIndex) {
    setFinished(false);
    setIndex(nextIndex);
  }

  function restart() {
    resetPart(part);
    goTo(0);
  }

  return (
    <>
      <section className="card">
        <div className="page-head">
          <div>
            <span className="pill">{activeModule.title}</span>
            <h2>{part.title}</h2>
            <p className="muted">
              Question {index + 1} / {part.questions.length} · Score :{" "}
              {stats.correct} / {stats.total}
            </p>
          </div>
          <RobotMascot mood={mood} label="Coach Quiz CoursFlow" />
        </div>

        {quizPaused && (
          <p className="notice warn" role="status">
            Le professeur a mis le quiz en pause : les réponses sont bloquées.
          </p>
        )}

        <nav className="dots" aria-label="Questions de la partie">
          {part.questions.map((q, i) => {
            const answered = answeredMap[q.id];
            let cls = "dot";
            let state = "non répondue";
            if (answered) {
              cls += answered.correct ? " ok" : " err";
              state = answered.correct ? "correcte" : "incorrecte";
            }
            if (i === index) cls += " current";
            return (
              <button
                key={q.id}
                type="button"
                className={cls}
                aria-label={`Question ${i + 1}, ${state}`}
                aria-current={i === index ? "step" : undefined}
                onClick={() => goTo(i)}
              >
                {i + 1}
              </button>
            );
          })}
        </nav>

        <p className="question">{question.question}</p>

        <div className="options">
          {shuffledIndexes(question.id, question.options.length).map(
            (optionIdx, position) => {
              let cls = "option";
              if (record) {
                if (optionIdx === question.answer) cls += " correct";
                else if (optionIdx === record.optionIdx) cls += " wrong";
              }
              return (
                <button
                  key={optionIdx}
                  type="button"
                  className={cls}
                  disabled={Boolean(record) || quizPaused}
                  onClick={() => answerQuestion(question, optionIdx)}
                >
                  <span className="option-letter">{LETTERS[position]}</span>
                  {question.options[optionIdx]}
                </button>
              );
            }
          )}
        </div>

        {record && (
          <p
            className={record.correct ? "notice ok" : "notice err"}
            role="status"
          >
            {record.correct
              ? "Réponse correcte — bien joué !"
              : `Pas tout à fait. La bonne réponse est : ${question.options[question.answer]}.`}
          </p>
        )}

        <div className="actions footer">
          <button
            type="button"
            className="btn"
            disabled={index === 0}
            onClick={() => goTo(index - 1)}
          >
            ← Précédente
          </button>
          {isLast ? (
            <button
              type="button"
              className="btn primary"
              onClick={() => setFinished(true)}
            >
              Voir le bilan
            </button>
          ) : (
            <button
              type="button"
              className="btn primary"
              onClick={() => goTo(index + 1)}
            >
              Suivante →
            </button>
          )}
          <button type="button" className="btn" onClick={restart}>
            Recommencer la partie
          </button>
        </div>
      </section>

      {finished && (
        <section className="card">
          <h3>
            Bilan : {stats.correct} / {stats.total} (
            {Math.round((stats.correct / stats.total) * 100)}%)
          </h3>
          <p className="muted">
            {stats.answered < stats.total
              ? `Il reste ${stats.total - stats.answered} question(s) sans réponse.`
              : stats.correct === stats.total
                ? "Score parfait !"
                : "Relis les réponses ci-dessous pour progresser."}
          </p>

          <ol className="review">
            {part.questions.map((q) => {
              const answered = answeredMap[q.id];
              let cls = "";
              if (answered) cls = answered.correct ? "ok" : "err";
              return (
                <li key={q.id} className={cls}>
                  <span>{q.question}</span>
                  <strong>
                    {answered ? q.options[q.answer] : "Non répondue"}
                  </strong>
                </li>
              );
            })}
          </ol>

          <div className="actions">
            {nextPart && (
              <button
                type="button"
                className="btn primary"
                onClick={() => selectPart(nextPart.id)}
              >
                Partie suivante →
              </button>
            )}
            <button
              type="button"
              className="btn"
              onClick={() => toggleVote(part.id)}
            >
              {hasVoted(part.id)
                ? "✓ Révision demandée"
                : "Demander à revoir cette partie"}
            </button>
            <Link className="btn" to="/votes">
              Voir les votes
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
