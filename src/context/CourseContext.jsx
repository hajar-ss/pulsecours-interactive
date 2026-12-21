import { createContext, useContext, useEffect, useState } from "react";

const CourseContext = createContext(null);

export const COURSE_PARTS = [
  { id: 1, title: "Partie 1 : Introduction & Complexité", votes: 2 },
  { id: 2, title: "Partie 2 : Structures de données", votes: 5 },
  { id: 3, title: "Partie 3 : Programmation dynamique", votes: 14 },
];

export const QUIZ_QUESTIONS = [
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
  {
    id: 3,
    question: "Quelle structure de données suit le principe LIFO ?",
    options: ["Une file (Queue)", "Une pile (Stack)", "Un graphe orienté"],
    answer: 1,
  },
  {
    id: 4,
    question: "Dans un arbre binaire de recherche équilibré, quelle est la hauteur moyenne ?",
    options: ["O(log n)", "O(n)", "O(1)"],
    answer: 0,
  },
  {
    id: 5,
    question: "Quel algorithme est le plus adapté pour trouver le plus court chemin sans poids négatifs ?",
    options: ["DFS", "Dijkstra", "Tri fusion"],
    answer: 1,
  },
  {
    id: 6,
    question: "Quel est l'avantage principal d'une table de hachage en moyenne ?",
    options: [
      "Accès en O(1)",
      "Éléments toujours triés",
      "Aucune collision possible",
    ],
    answer: 0,
  },
  {
    id: 7,
    question: "En SQL, quelle clause filtre les groupes après un GROUP BY ?",
    options: ["WHERE", "HAVING", "ORDER BY"],
    answer: 1,
  },
];

const STORAGE_KEY = "pulsecours_state_v1";

export function CourseProvider({ children }) {
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch {
      return null;
    }
  })();

  const [role, setRole] = useState(saved?.role || "student");
  const [theme, setTheme] = useState(saved?.theme || "light");
  const [parts, setParts] = useState(saved?.parts || COURSE_PARTS);
  const [activePartId, setActivePartId] = useState(saved?.activePartId || 3);
  const [votedPartIds, setVotedPartIds] = useState(saved?.votedPartIds || []);
  const [quizIndex, setQuizIndex] = useState(saved?.quizIndex || 0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answeredQuestionIds, setAnsweredQuestionIds] = useState(
    saved?.answeredQuestionIds || []
  );
  const [score, setScore] = useState(saved?.score || 0);
  const [answeredCount, setAnsweredCount] = useState(saved?.answeredCount || 0);
  const [quizLive, setQuizLive] = useState(saved?.quizLive ?? true);
  const [errorGuess, setErrorGuess] = useState(saved?.errorGuess || "");
  const [errorSolved, setErrorSolved] = useState(saved?.errorSolved || false);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        role,
        theme,
        parts,
        activePartId,
        votedPartIds,
        quizIndex,
        answeredQuestionIds,
        score,
        answeredCount,
        quizLive,
        errorGuess,
        errorSolved,
      })
    );
  }, [
    role,
    theme,
    parts,
    activePartId,
    votedPartIds,
    quizIndex,
    answeredQuestionIds,
    score,
    answeredCount,
    quizLive,
    errorGuess,
    errorSolved,
  ]);

  const progress = Math.min(
    100,
    Math.round((answeredCount / QUIZ_QUESTIONS.length) * 100)
  );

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
    if (!quizLive) return;
    const currentQuestion = QUIZ_QUESTIONS[quizIndex];
    if (!currentQuestion || answeredQuestionIds.includes(currentQuestion.id)) {
      return;
    }

    setSelectedOption(optionIdx);
    setAnsweredQuestionIds((prev) => [...prev, currentQuestion.id]);
    setAnsweredCount((c) => Math.min(QUIZ_QUESTIONS.length, c + 1));

    if (Number(optionIdx) === Number(currentQuestion.answer)) {
      setScore((s) => Math.min(QUIZ_QUESTIONS.length, s + 1));
    }
  }

  function handlePrevQuestion() {
    setSelectedOption(null);
    setQuizIndex((prev) =>
      prev === 0 ? QUIZ_QUESTIONS.length - 1 : prev - 1
    );
  }

  function handleNextQuestion() {
    setSelectedOption(null);
    setQuizIndex((prev) => (prev + 1) % QUIZ_QUESTIONS.length);
  }

  function handleResetQuiz() {
    setQuizIndex(0);
    setSelectedOption(null);
    setAnsweredQuestionIds([]);
    setScore(0);
    setAnsweredCount(0);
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
    <CourseContext.Provider
      value={{
        role,
        setRole,
        theme,
        setTheme,
        parts,
        activePartId,
        setActivePartId,
        votedPartIds,
        quizIndex,
        selectedOption,
        answeredQuestionIds,
        score,
        answeredCount,
        progress,
        badges,
        quizLive,
        setQuizLive,
        errorGuess,
        setErrorGuess,
        errorSolved,
        setErrorSolved,
        handleVoteReview,
        handleAnswer,
        handlePrevQuestion,
        handleNextQuestion,
        handleResetQuiz,
        handleExportSummary,
      }}
    >
      {children}
    </CourseContext.Provider>
  );
}

export function useCourse() {
  return useContext(CourseContext);
}