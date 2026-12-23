import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCourse } from "../context/CourseContext";
import ProgressBar from "./ProgressBar";

function normalize(text) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

export default function CourseSidebar() {
  const { modules, activeModule, activePart, selectPart, statsFor } =
    useCourse();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openModuleId, setOpenModuleId] = useState(activeModule.id);
  const [seenModuleId, setSeenModuleId] = useState(activeModule.id);
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // Ouvre le module actif quand il change depuis une autre page.
  if (seenModuleId !== activeModule.id) {
    setSeenModuleId(activeModule.id);
    setOpenModuleId(activeModule.id);
  }

  const needle = normalize(query.trim());
  const visibleModules = modules
    .map((module) => ({
      module,
      parts:
        !needle || normalize(module.title).includes(needle)
          ? module.parts
          : module.parts.filter((part) =>
              normalize(part.title).includes(needle)
            ),
    }))
    .filter(({ parts }) => parts.length > 0);

  function openPart(partId) {
    selectPart(partId);
    setMobileOpen(false);
    if (pathname === "/") navigate("/quiz");
  }

  return (
    <aside className="sidebar card">
      <button
        type="button"
        className="btn sidebar-toggle"
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((open) => !open)}
      >
        ☰ {mobileOpen ? "Masquer les modules" : activeModule.title}
      </button>

      <div className={mobileOpen ? "sidebar-body open" : "sidebar-body"}>
        <input
          type="search"
          className="input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un cours…"
          aria-label="Rechercher un module ou une partie"
        />

        {visibleModules.length === 0 && (
          <p className="muted small">Aucun cours ne correspond.</p>
        )}

        <ul className="module-list">
          {visibleModules.map(({ module, parts }) => {
            const open = Boolean(needle) || openModuleId === module.id;
            const stats = statsFor(module.parts);
            return (
              <li key={module.id}>
                <button
                  type="button"
                  className={
                    module.id === activeModule.id
                      ? "module-head current"
                      : "module-head"
                  }
                  aria-expanded={open}
                  onClick={() => setOpenModuleId(open ? null : module.id)}
                >
                  <span>{module.title}</span>
                  <span className="module-percent">{stats.percent}%</span>
                </button>
                <ProgressBar
                  value={stats.percent}
                  label={`Progression ${module.title}`}
                />

                {open && (
                  <ul className="part-list">
                    {parts.map((part) => {
                      const partStats = statsFor([part]);
                      const done = partStats.answered === partStats.total;
                      return (
                        <li key={part.id}>
                          <button
                            type="button"
                            className={
                              part.id === activePart.id
                                ? "part-link active"
                                : "part-link"
                            }
                            aria-current={
                              part.id === activePart.id ? "true" : undefined
                            }
                            onClick={() => openPart(part.id)}
                          >
                            <span>{part.title}</span>
                            <span className={done ? "count done" : "count"}>
                              {done
                                ? "✓"
                                : `${partStats.answered}/${partStats.total}`}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
