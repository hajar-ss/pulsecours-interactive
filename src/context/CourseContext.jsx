import { createContext, useContext, useEffect, useState } from "react";
import { COURSE_MODULES } from "../data/modules";
import { CHALLENGES } from "../data/challenges";
import { isProfUnlocked, setProfUnlocked } from "../utils/profPin";
import { downloadJson } from "../utils/download";

const CourseContext = createContext(null);
const STORAGE_KEY = "pulsecours_state_v2";
const BUG_HUNT_KEY = "pulsecours_bughunt_v1";
const DEFAULT_PART_ID = "m6-p1";

const ALL_PARTS = COURSE_MODULES.flatMap((module) =>
  module.parts.map((part) => ({ module, part }))
);

function readStored(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

function writeStored(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Stockage indisponible (navigation privée, quota) : on reste en mémoire.
  }
}

function preferredTheme() {
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function CourseProvider({ children }) {
  const [saved] = useState(() => readStored(STORAGE_KEY));

  const [theme, setTheme] = useState(() => saved.theme || preferredTheme());
  const [activePartId, setActivePartId] = useState(
    saved.activePartId || DEFAULT_PART_ID
  );
  const [votedPartIds, setVotedPartIds] = useState(saved.votedPartIds || []);
  const [answeredMap, setAnsweredMap] = useState(saved.answeredMap || {});
  const [quizPaused, setQuizPaused] = useState(
    Boolean(saved.quizPaused || saved.quizLive === false)
  );
  const [solvedMap, setSolvedMap] = useState(() => readStored(BUG_HUNT_KEY));
  const [isProf, setIsProf] = useState(isProfUnlocked);

  const active =
    ALL_PARTS.find(({ part }) => part.id === activePartId) || ALL_PARTS[0];
  const activeModule = active.module;
  const activePart = active.part;

  useEffect(() => {
    writeStored(STORAGE_KEY, {
      theme,
      activePartId,
      votedPartIds,
      answeredMap,
      quizPaused,
    });
  }, [theme, activePartId, votedPartIds, answeredMap, quizPaused]);

  useEffect(() => {
    writeStored(BUG_HUNT_KEY, solvedMap);
  }, [solvedMap]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  function statsFor(parts) {
    let total = 0;
    let answered = 0;
    let correct = 0;
    for (const part of parts) {
      for (const question of part.questions) {
        total += 1;
        const record = answeredMap[question.id];
        if (record) {
          answered += 1;
          if (record.correct) correct += 1;
        }
      }
    }
    const percent = total ? Math.round((answered / total) * 100) : 0;
    return { total, answered, correct, percent };
  }

  const globalStats = statsFor(ALL_PARTS.map(({ part }) => part));
  const solvedCount = CHALLENGES.filter((c) => solvedMap[c.id]).length;
  const perfectParts = ALL_PARTS.filter(({ part }) => {
    const stats = statsFor([part]);
    return stats.total > 0 && stats.correct === stats.total;
  }).length;

  const badges = [
    {
      id: "first-vote",
      icon: "🗳️",
      title: "Premier vote",
      condition: "Voter pour au moins une partie à revoir.",
      current: votedPartIds.length,
      target: 1,
    },
    {
      id: "sharp-mind",
      icon: "⚡",
      title: "Esprit vif",
      condition: "Donner au moins une bonne réponse à un quiz.",
      current: globalStats.correct,
      target: 1,
    },
    {
      id: "bug-hunter",
      icon: "🐛",
      title: "Chasseur d'erreur",
      condition: "Résoudre au moins un défi Bug Hunt.",
      current: solvedCount,
      target: 1,
    },
    {
      id: "flawless",
      icon: "🏆",
      title: "Sans faute",
      condition: "Réussir toutes les questions d'une partie.",
      current: perfectParts,
      target: 1,
    },
    {
      id: "debug-master",
      icon: "🛠️",
      title: "Débogueur expert",
      condition: "Résoudre tous les défis Bug Hunt.",
      current: solvedCount,
      target: CHALLENGES.length,
    },
  ].map((badge) => ({
    ...badge,
    current: Math.min(badge.current, badge.target),
    unlocked: badge.current >= badge.target,
  }));

  function answerQuestion(question, optionIdx) {
    if (quizPaused) return;
    setAnsweredMap((prev) =>
      prev[question.id]
        ? prev
        : {
            ...prev,
            [question.id]: { optionIdx, correct: optionIdx === question.answer },
          }
    );
  }

  function resetPart(part) {
    setAnsweredMap((prev) => {
      const next = { ...prev };
      for (const question of part.questions) delete next[question.id];
      return next;
    });
  }

  function toggleVote(partId) {
    setVotedPartIds((prev) =>
      prev.includes(partId)
        ? prev.filter((id) => id !== partId)
        : [...prev, partId]
    );
  }

  function hasVoted(partId) {
    return votedPartIds.includes(partId);
  }

  // part.votes est une valeur de démonstration ; le vote local s'y ajoute.
  function votesFor(part) {
    return part.votes + (hasVoted(part.id) ? 1 : 0);
  }

  function solveChallenge(id) {
    setSolvedMap((prev) => ({ ...prev, [id]: true }));
  }

  function resetChallenges() {
    setSolvedMap({});
  }

  function unlockProf() {
    setProfUnlocked(true);
    setIsProf(true);
  }

  function lockProf() {
    setProfUnlocked(false);
    setIsProf(false);
  }

  function exportSummary() {
    downloadJson("coursflow-bilan.json", {
      project: "CoursFlow",
      exportedAt: new Date().toISOString(),
      module: activeModule.title,
      part: activePart.title,
      activePartStats: statsFor([activePart]),
      global: globalStats,
      bugHuntSolved: solvedCount,
      badges: badges.filter((b) => b.unlocked).map((b) => b.title),
    });
  }

  return (
    <CourseContext.Provider
      value={{
        modules: COURSE_MODULES,
        activeModule,
        activePart,
        selectPart: setActivePartId,
        statsFor,
        globalStats,
        answeredMap,
        answerQuestion,
        resetPart,
        theme,
        setTheme,
        quizPaused,
        setQuizPaused,
        hasVoted,
        toggleVote,
        votesFor,
        solvedMap,
        solvedCount,
        solveChallenge,
        resetChallenges,
        badges,
        isProf,
        unlockProf,
        lockProf,
        exportSummary,
      }}
    >
      {children}
    </CourseContext.Provider>
  );
}

export function useCourse() {
  return useContext(CourseContext);
}
