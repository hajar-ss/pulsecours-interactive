import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { COURSE_MODULES } from "../data/modules";

const CourseContext = createContext(null);
const STORAGE_KEY = "pulsecours_state_v2";

export function CourseProvider({ children }) {
  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    } catch {
      return null;
    }
  })();

  const defaultModule = COURSE_MODULES.find((m) => m.id === "m6") || COURSE_MODULES[0];
  const defaultPart = defaultModule.parts[0];

  const [role, setRole] = useState(saved?.role || "student");
  const [theme, setTheme] = useState(saved?.theme || "light");
  const [activeModuleId, setActiveModuleId] = useState(
    saved?.activeModuleId || defaultModule.id
  );
  const [activePartId, setActivePartId] = useState(
    saved?.activePartId || defaultPart.id
  );
  const [votedPartIds, setVotedPartIds] = useState(saved?.votedPartIds || []);
  const [extraVotes, setExtraVotes] = useState(saved?.extraVotes || {});
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [answeredMap, setAnsweredMap] = useState(saved?.answeredMap || {});
  const [quizLive, setQuizLive] = useState(saved?.quizLive ?? true);
  const [quizPaused, setQuizPaused] = useState(saved?.quizPaused ?? false);
  const [errorGuess, setErrorGuess] = useState(saved?.errorGuess || "");
  const [errorSolved, setErrorSolved] = useState(saved?.errorSolved || false);

  const activeModule = useMemo(
    () => COURSE_MODULES.find((m) => m.id === activeModuleId) || COURSE_MODULES[0],
    [activeModuleId]
  );

  const activePart = useMemo(
    () =>
      activeModule.parts.find((p) => p.id === activePartId) ||
      activeModule.parts[0],
    [activeModule, activePartId]
  );

  const parts = useMemo(
    () =>
      activeModule.parts.map((p) => ({
        ...p,
        votes: p.votes + (extraVotes[p.id] || 0),
      })),
    [activeModule, extraVotes]
  );

  const partQuestions = activePart.questions;
  const safeQuizIndex = Math.min(quizIndex, Math.max(0, partQuestions.length - 1));

  const partStats = useMemo(() => {
    let score = 0;
    let answeredCount = 0;
    for (const q of partQuestions) {
      const rec = answeredMap[q.id];
      if (rec) {
        answeredCount += 1;
        if (rec.correct) score += 1;
      }
    }
    return { score, answeredCount, total: partQuestions.length };
  }, [partQuestions, answeredMap]);

  const totalQuestionsCount = useMemo(
    () =>
      COURSE_MODULES.reduce(
        (acc, m) => acc + m.parts.reduce((s, p) => s + p.questions.length, 0),
        0
      ),
    []
  );

  const totalScore = useMemo(
    () => Object.values(answeredMap).filter((r) => r?.correct).length,
    [answeredMap]
  );

  const totalAnsweredCount = useMemo(
    () => Object.keys(answeredMap).length,
    [answeredMap]
  );

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        role,
        theme,
        activeModuleId: activeModule.id,
        activePartId: activePart.id,
        votedPartIds,
        extraVotes,
        answeredMap,
        quizLive,
        quizPaused,
        errorGuess,
        errorSolved,
      })
    );
  }, [
    role,
    theme,
    activeModule.id,
    activePart.id,
    votedPartIds,
    extraVotes,
    answeredMap,
    quizLive,
    quizPaused,
    errorGuess,
    errorSolved,
  ]);

  function selectModule(moduleId) {
    const mod = COURSE_MODULES.find((m) => m.id === moduleId) || COURSE_MODULES[0];
    setActiveModuleId(mod.id);
    setActivePartId(mod.parts[0].id);
    setQuizIndex(0);
    setSelectedOption(null);
  }

  function selectPart(partId) {
    setActivePartId(partId);
    setQuizIndex(0);
    setSelectedOption(null);
  }

  function handleVoteReview(partId) {
    if (votedPartIds.includes(partId)) return;
    setVotedPartIds((prev) => [...prev, partId]);
    setExtraVotes((prev) => ({ ...prev, [partId]: (prev[partId] || 0) + 1 }));
  }

  function toggleReviewVote(partId) {
    if (votedPartIds.includes(partId)) {
      setVotedPartIds((prev) => prev.filter((id) => id !== partId));
      setExtraVotes((prev) => ({
        ...prev,
        [partId]: Math.max(0, (prev[partId] || 0) - 1),
      }));
      return;
    }
    handleVoteReview(partId);
  }

  function toggleQuizPause() {
    setQuizPaused((prev) => {
      const next = !prev;
      setQuizLive(!next);
      return next;
    });
  }

  function handleAnswer(optionIdx) {
    if (!quizLive || quizPaused) return;
    const q = partQuestions[safeQuizIndex];
    if (!q || answeredMap[q.id]) return;

    const correct = Number(optionIdx) === Number(q.answer);
    setSelectedOption(optionIdx);
    setAnsweredMap((prev) => ({
      ...prev,
      [q.id]: { optionIdx, correct },
    }));
  }

  function handlePrevQuestion() {
    setSelectedOption(null);
    setQuizIndex((prev) => (prev === 0 ? partQuestions.length - 1 : prev - 1));
  }

  function handleNextQuestion() {
    setSelectedOption(null);
    setQuizIndex((prev) => (prev + 1) % partQuestions.length);
  }

  function handleResetQuiz() {
    const ids = new Set(partQuestions.map((q) => q.id));
    setAnsweredMap((prev) => {
      const next = {};
      for (const [k, v] of Object.entries(prev)) {
        if (!ids.has(k)) next[k] = v;
      }
      return next;
    });
    setQuizIndex(0);
    setSelectedOption(null);
  }

  function handleExportSummary() {
    const payload = {
      project: "PulseCours",
      module: activeModule.title,
      part: activePart.title,
      partScore: partStats.score,
      partAnswered: partStats.answeredCount,
      totalScore,
      totalAnswered: totalAnsweredCount,
      totalQuestions: totalQuestionsCount,
      errorSolved,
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

  const progress = Math.min(
    100,
    Math.round((partStats.answeredCount / Math.max(1, partStats.total)) * 100)
  );

  const badges = [
    { label: "Premier vote", unlocked: votedPartIds.length > 0 },
    { label: "Chasseur d'erreur", unlocked: errorSolved },
    { label: "Esprit vif", unlocked: totalScore >= 2 },
  ];

  return (
    <CourseContext.Provider
      value={{
        modules: COURSE_MODULES,
        activeModule,
        activePart,
        parts,
        partQuestions,
        partStats,
        totalQuestionsCount,
        totalScore,
        totalAnsweredCount,
        role,
        setRole,
        theme,
        setTheme,
        votedPartIds,
        quizIndex: safeQuizIndex,
        selectedOption,
        answeredMap,
        score: partStats.score,
        answeredCount: partStats.answeredCount,
        progress,
        badges,
        quizLive,
        setQuizLive,
        quizPaused,
        setQuizPaused,
        toggleQuizPause,
        toggleReviewVote,
        reviewVotes: Object.fromEntries(
          COURSE_MODULES.flatMap((m) =>
            m.parts.map((p) => [p.id, p.votes + (extraVotes[p.id] || 0)])
          )
        ),
        userVotes: Object.fromEntries(votedPartIds.map((id) => [id, true])),
        myVotes: Object.fromEntries(votedPartIds.map((id) => [id, true])),
        errorGuess,
        setErrorGuess,
        errorSolved,
        setErrorSolved,
        selectModule,
        selectPart,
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