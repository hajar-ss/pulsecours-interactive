import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useCourse } from "../context/CourseContext";
import CourseSidebar from "../components/CourseSidebar";
import ProfPinModal from "../components/ProfPinModal";

const TABS = [
  { to: "/", label: "Accueil", icon: "⌂", end: true },
  { to: "/quiz", label: "Quiz", icon: "✓" },
  { to: "/votes", label: "Votes", icon: "↗" },
  { to: "/bug-hunt", label: "Bug Hunt", icon: "⌁" },
  { to: "/badges", label: "Badges", icon: "◆" },
  { to: "/prof", label: "Prof", icon: "◎" },
];

const SIDEBAR_PATHS = ["/", "/quiz", "/votes"];

export default function CourseLayout() {
  const { theme, setTheme, globalStats, isProf, unlockProf, lockProf } =
    useCourse();
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const { pathname } = useLocation();
  const withSidebar = SIDEBAR_PATHS.includes(pathname);

  return (
    <div className="shell">
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <span className="cf-logo-3d">CF</span>
            <div>
              <strong>CoursFlow</strong>
              <p>Cours interactif en direct</p>
            </div>
          </div>

          <nav className="tabs" aria-label="Navigation principale">
            {TABS.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) => (isActive ? "tab active" : "tab")}
              >
                <span className="tab-icon" aria-hidden="true">
                  {tab.icon}
                </span>
                {tab.label}
              </NavLink>
            ))}
          </nav>

          <div className="controls">
            <button
              type="button"
              className="btn icon"
              aria-label={
                theme === "light"
                  ? "Activer le thème sombre"
                  : "Activer le thème clair"
              }
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
              {theme === "light" ? "☾" : "☀"}
            </button>
            <button
              type="button"
              className="btn role"
              title={isProf ? "Quitter le mode Prof" : "Passer en mode Prof"}
              onClick={() => (isProf ? lockProf() : setPinModalOpen(true))}
            >
              {isProf ? "Prof" : "Étudiant"}
            </button>
          </div>
        </div>

        <div
          className="header-progress"
          role="progressbar"
          aria-label="Progression globale"
          aria-valuenow={globalStats.percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div style={{ width: `${globalStats.percent}%` }} />
        </div>
      </header>

      <main className={withSidebar ? "main with-sidebar" : "main"}>
        {withSidebar && <CourseSidebar />}
        <div className="content">
          <Outlet context={{ openPinModal: () => setPinModalOpen(true) }} />
        </div>
      </main>

      {pinModalOpen && (
        <ProfPinModal
          onClose={() => setPinModalOpen(false)}
          onSuccess={() => {
            unlockProf();
            setPinModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
