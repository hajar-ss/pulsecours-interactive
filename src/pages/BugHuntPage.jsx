import { useState } from "react";
import { useCourse } from "../context/CourseContext";

const VALID_KEYWORDS = [
  "<=",
  "length",
  "depassement",
  "dépassement",
  "indice",
  "index",
  "hors limite",
  "limite",
  "undefined",
];

export default function BugHuntPage() {
  const { errorGuess, setErrorGuess, errorSolved, setErrorSolved } = useCourse();
  const [feedback, setFeedback] = useState("");

  function handleCheck() {
    const normalized = errorGuess.trim().toLowerCase();
    if (!normalized) {
      setFeedback("Merci d'écrire ta réponse avant de valider.");
      return;
    }

    const isValid = VALID_KEYWORDS.some((kw) => normalized.includes(kw));
    if (isValid) {
      setErrorSolved(true);
      setFeedback("Bien vu ! <= provoque un dépassement d'indice.");
    } else {
      setFeedback("Pas tout à fait, cherche la condition de la boucle.");
    }
  }

  return (
    <section className="card">
      <h2>Erreur volontaire</h2>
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
        <button type="button" onClick={handleCheck}>
          Valider
        </button>
      </div>
      {(errorSolved || feedback) && (
        <p className="feedback">
          {errorSolved
            ? "Bien vu ! <= provoque un dépassement d'indice."
            : feedback}
        </p>
      )}
    </section>
  );
}