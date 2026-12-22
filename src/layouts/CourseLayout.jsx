import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useCourse } from "../context/CourseContext";
import ProfPinModal from "../components/ProfPinModal";
import { isProfUnlocked, setProfUnlocked } from "../utils/profPin";

const TABS = [
  { to: "/", label: "Séance", icon: "⌂", end: true },
  { to: "/quiz", label: "Quiz", icon: "✓" },
  { to: "/votes", label: "Votes", icon: "↗" },
  { to: "/bug-hunt", label: "Bug Hunt", icon: "⌁" },
  { to: "/badges", label: "Badges", icon: "◆" },
  { to: "/prof", label: "Prof", icon: "◎" },
];

export default function CourseLayout() {
  const {
    role,
    setRole,
    theme,
    setTheme,
    score,
    partStats,
    progress,
  } = useCourse();

  const [profUnlocked, setProfUnlockedState] = useState(() => isProfUnlocked());
  const [pinModalOpen, setPinModalOpen] = useState(false);

  useEffect(() => {
    if (role === "professor" && !profUnlocked) {
      setRole("student");
    }
  }, [role, profUnlocked, setRole]);

  const totalPartQuestions = partStats?.total ?? 7;

  const handleRoleToggle = () => {
    if (role === "student") {
      if (profUnlocked) {
        setRole("professor");
      } else {
        setPinModalOpen(true);
      }
      return;
    }

    setProfUnlocked(false);
    setProfUnlockedState(false);
    setRole("student");
  };

  const handlePinSuccess = () => {
    setProfUnlocked(true);
    setProfUnlockedState(true);
    setPinModalOpen(false);
    setRole("professor");
  };

  return (
    <div className="pc-shell" data-theme={theme}>
      <header className="pc-header">
        <div className="pc-header-inner">
          <div className="pc-brand">
            <span className="pc-mark cf-logo-3d">
  <span className="cf-glyph">CF</span>
</span>
            <div>
              <strong>CoursFlow</strong>
              <p>Cours interactif en direct</p>
            </div>
          </div>

          <nav className="pc-tabs" aria-label="Navigation principale">
            {TABS.map((t) => (
              <NavLink
                key={t.to}
                to={t.to}
                end={t.end}
                className={({ isActive }) =>
                  isActive ? "pc-tab active" : "pc-tab"
                }
              >
                <span className="pc-tab-icon" aria-hidden="true">{t.icon}</span>
                {t.label}
              </NavLink>
            ))}
          </nav>

          <div className="pc-controls">
            <button
              type="button"
              className="ghost-btn"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
            >
              {theme === "light" ? "Sombre" : "Clair"}
            </button>
            <button
              type="button"
              className="role-pill"
              onClick={handleRoleToggle}
            >
              {role === "student" ? "Étudiant" : "Prof"}
            </button>
          </div>
        </div>

        <div className="pc-progress-strip">
          <div className="pc-progress-bar" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <main className="pc-main">
        <div className="pc-meta-bar">
          <span>Progression : {progress}%</span>
          <span>
            Score : {score} / {totalPartQuestions}
          </span>
        </div>
        <Outlet />
      </main>

      <ProfPinModal
        open={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        onSuccess={handlePinSuccess}
      />
    </div>
  );
}
