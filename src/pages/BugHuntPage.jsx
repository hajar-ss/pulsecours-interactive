import { useEffect, useMemo, useState } from "react";
import { useCourse } from "../context/CourseContext";

const CHALLENGES = [
  {
    id: "off-by-one",
    title: "Boucle & bornes de tableau",
    moduleHint: "Développement multiplateformes",
    snippet: `for (let i = 0; i <= arr.length; i++) {\n  sum += arr[i];\n}`,
    question: "Quel est le bug caché dans cette boucle ?",
    placeholder: "Ex: <= au lieu de < (off-by-one)",
    hint: "Vérifie la dernière valeur de i : arr[arr.length] vaut undefined.",
    explanation:
      "C'est un off-by-one error : avec <=, la boucle lit arr[arr.length] (undefined) et fausse la somme (NaN). Il faut i < arr.length.",
    patterns: [/i\s*<\s*arr\.length/i, /<=\s*au\s*lieu\s*de\s*</i, /off[\s-]*by[\s-]*one/i, /d[ée]passement/i],
  },
  {
    id: "strict-equality",
    title: "Comparaison & types",
    moduleHint: "Architecture Web",
    snippet: `if (statusCode == "200") {\n  return true;\n}`,
    question: "Quel risque ou bug y a-t-il dans cette condition ?",
    placeholder: "Ex: utiliser === au lieu de ==",
    hint: "La coercition implicite de types peut faire passer des valeurs inattendues.",
    explanation:
      "L'opérateur == force la conversion de type. Il vaut mieux utiliser === pour comparer strictement la valeur et le type.",
    patterns: [/===/i, /strict/i, /coercition/i, /type/i],
  },
  {
    id: "stale-closure",
    title: "État React & mise à jour",
    moduleHint: "Développement web React",
    snippet: `setCount(count + 1);\nsetCount(count + 1);`,
    question: "Pourquoi le compteur n'augmente que de 1 ?",
    placeholder: "Ex: utiliser prev => prev + 1",
    hint: "Les deux appels lisent la même valeur figée de count dans le rendu courant.",
    explanation:
      "À cause de la fermeture (closure) sur count, les deux appels utilisent l'ancienne valeur. Utilise la forme fonctionnelle : setCount((c) => c + 1).",
    patterns: [/prev/i, /fonctionnel/i, /closure/i, /callback/i, /updater/i],
  },
  {
    id: "sql-where",
    title: "Requête SQL sans filtre",
    moduleHint: "Bases de données",
    snippet: `DELETE FROM sessions;\n-- objectif : supprimer la session expirée #12`,
    question: "Quel est le problème critique de cette requête ?",
    placeholder: "Ex: manque clause WHERE",
    hint: "Regarde ce qui se passe sur toute la table s'il n'y a pas de condition.",
    explanation:
      "Sans clause WHERE, DELETE supprime toutes les lignes de la table sessions. Il faut ajouter WHERE id = 12.",
    patterns: [/where/i, /toutes\s*les\s*lignes/i, /condition/i, /filtre/i],
  },
];

const STORAGE_KEY = "pulsecours_bughunt_v1";

function loadSolvedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export default function BugHuntPage() {
  const course = useCourse();
  const activeModule = course?.activeModule;
  const activePart = course?.activePart;

  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [showHint, setShowHint] = useState(false);
  const [solvedMap, setSolvedMap] = useState(loadSolvedState);
  const [feedback, setFeedback] = useState(null); // { type: "ok" | "err", text: string }

  const challenge = CHALLENGES[index];
  const isSolved = Boolean(solvedMap[challenge.id]);

  const solvedCount = useMemo(
    () => CHALLENGES.filter((c) => solvedMap[c.id]).length,
    [solvedMap]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(solvedMap));
    } catch {
      // Ignore storage quota errors
    }
  }, [solvedMap]);

  const handleSelectChallenge = (nextIndex) => {
    setIndex(nextIndex);
    setAnswer("");
    setShowHint(false);
    setFeedback(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = answer.trim();
    if (!trimmed) {
      setFeedback({
        type: "err",
        text: "Kteb l-bug wla l-correction 9bel ma t-valid-i.",
      });
      return;
    }

    const matched = challenge.patterns.some((rx) => rx.test(trimmed));
    if (matched) {
      setSolvedMap((prev) => ({ ...prev, [challenge.id]: true }));
      if (typeof course?.setErrorSolved === "function") {
        course.setErrorSolved(true);
      }
      if (typeof course?.unlockBadge === "function") {
        course.unlockBadge("bug-hunter");
      }
      setFeedback({
        type: "ok",
        text: `Mzyan! ${challenge.explanation}`,
      });
    } else {
      setFeedback({
        type: "err",
        text: "Mazal ma-t-b-y-y-n-c-h l-bug — j-r-r-b l-indice wla chof l-condition f l-code.",
      });
    }
  };

  const handleReset = () => {
    setSolvedMap({});
    setAnswer("");
    setShowHint(false);
    setFeedback(null);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  return (
    <section className="card bughunt-page">
      <div className="bughunt-top">
        <div>
          <span className="pill">Erreur volontaire</span>
          <h2>Défi Bug Hunt</h2>
          <p className="muted">
            Module actif : <strong>{activeModule?.title || "—"}</strong>
            {activePart?.title ? ` · Partie : ${activePart.title}` : ""}
          </p>
        </div>

        <div className="bughunt-score">
          <strong>
            {solvedCount} / {CHALLENGES.length}
          </strong>
          <span className="muted">défis résolus</span>
        </div>
      </div>

      <div className="part-switcher" role="group" aria-label="Choisir un défi">
        {CHALLENGES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={
              idx === index
                ? "part-chip active"
                : solvedMap[item.id]
                ? "part-chip solved"
                : "part-chip"
            }
            onClick={() => handleSelectChallenge(idx)}
          >
            {solvedMap[item.id] ? "✓ " : ""}
            {item.title}
          </button>
        ))}
      </div>

      <div className="bughunt-arena">
        <div className="bughunt-meta">
          <span className="vote-module-badge">{challenge.moduleHint}</span>
          {isSolved && <span className="vote-current-badge">Résolu</span>}
        </div>

        <pre className="bughunt-code">
          <code>{challenge.snippet}</code>
        </pre>

        <p className="bughunt-question">{challenge.question}</p>

        <form className="bughunt-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="bughunt-input"
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder={challenge.placeholder}
            aria-label="Réponse au bug"
          />
          <button type="submit" className="vote-btn">
            Valider
          </button>
        </form>

        <div className="bughunt-actions">
          <button
            type="button"
            className="ghost-btn"
            onClick={() => setShowHint((h) => !h)}
          >
            {showHint ? "Masquer l'indice" : "Indice"}
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={() =>
              handleSelectChallenge((index + 1) % CHALLENGES.length)
            }
          >
            Défi suivant
          </button>
          {solvedCount > 0 && (
            <button type="button" className="ghost-btn" onClick={handleReset}>
              Réinitialiser
            </button>
          )}
        </div>

        {showHint && <p className="bughunt-hint">Indice : {challenge.hint}</p>}

        {feedback && (
          <div
            className={
              feedback.type === "ok"
                ? "bughunt-feedback ok"
                : "bughunt-feedback err"
            }
            role="status"
          >
            {feedback.text}
          </div>
        )}
      </div>
    </section>
  );
}