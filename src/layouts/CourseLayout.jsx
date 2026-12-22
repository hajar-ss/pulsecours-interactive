import { NavLink, Outlet } from "react-router-dom";
import { useCourse } from "../context/CourseContext";

const TABS = [
  { to: "/", label: "Séance", end: true },
  { to: "/quiz", label: "Quiz" },
  { to: "/votes", label: "Votes" },
  { to: "/bug-hunt", label: "Bug Hunt" },
  { to: "/badges", label: "Badges" },
  { to: "/prof", label: "Prof" },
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

  const totalPartQuestions = partStats?.total ?? 7;

  return (
    <div className="pc-shell" data-theme={theme}>
      <header className="pc-header">
        <div className="pc-header-inner">
          <div className="pc-brand">
            <span className="pc-mark">PC</span>
            <div>
              <strong>PulseCours</strong>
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
              onClick={() =>
                setRole((r) => (r === "student" ? "professor" : "student"))
              }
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
    </div>
  );
}