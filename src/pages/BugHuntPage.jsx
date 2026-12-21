import { useCourse } from "../context/CourseContext";

export default function BugHuntPage() {
  const { errorGuess, setErrorGuess, errorSolved, setErrorSolved } = useCourse();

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
    </section>
  );
}