export default function RobotMascot({ mood = "idle", label = "Coach Quiz CoursFlow" }) {
  const isHappy = mood === "happy";
  const isWink = mood === "wink";

  return (
    <div
      className={`cf-bot cf-bot--${mood}`}
      role="img"
      aria-label={label}
      title={isHappy ? "Bravo !" : isWink ? "En direct" : "Assistant IA"}
    >
      <svg
        viewBox="0 0 64 64"
        className="cf-bot__svg"
        aria-hidden="true"
      >
        {/* Antenne */}
        <line x1="32" y1="7" x2="32" y2="16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <circle cx="32" cy="6" r="3.5" className="cf-bot__beacon" />

        {/* Jna7at sghar (robot tayr) */}
        <path
          className="cf-bot__wing cf-bot__wing--l"
          d="M16 32 C6 22, 4 34, 14 40 Z"
        />
        <path
          className="cf-bot__wing cf-bot__wing--r"
          d="M48 32 C58 22, 60 34, 50 40 Z"
        />

        {/* Corps / Tête 3D */}
        <rect x="14" y="16" width="36" height="32" rx="14" className="cf-bot__shell" />
        {/* Visière */}
        <rect x="19" y="23" width="26" height="15" rx="7.5" className="cf-bot__visor" />

        {/* 3-y-n-i-n */}
        {isHappy ? (
          <>
            <path d="M23 31 Q27 26 31 31" fill="none" stroke="#34d399" strokeWidth="2.8" strokeLinecap="round" />
            <path d="M33 31 Q37 26 41 31" fill="none" stroke="#34d399" strokeWidth="2.8" strokeLinecap="round" />
          </>
        ) : isWink ? (
          <>
            <circle cx="27" cy="30.5" r="2.6" fill="#a5b4fc" />
            <path d="M34 31 Q37.5 28 41 31" fill="none" stroke="#a5b4fc" strokeWidth="2.6" strokeLinecap="round" />
          </>
        ) : (
          <>
            <circle cx="27" cy="30.5" r="2.6" fill="#c7d2fe" />
            <circle cx="37" cy="30.5" r="2.6" fill="#c7d2fe" />
          </>
        )}

        {/* Sourire / barre */}
        <path
          d={isHappy ? "M27 35 Q32 39 37 35" : "M29 35.5 H35"}
          fill="none"
          stroke={isHappy ? "#6ee7b7" : "#94a3b8"}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <span className="cf-bot__tag">
        {isHappy ? "Bravo" : isWink ? "Live" : "IA"}
      </span>
    </div>
  );
}