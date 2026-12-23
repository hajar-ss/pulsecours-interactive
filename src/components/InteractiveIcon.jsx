import { useState } from "react";

export default function InteractiveIcon({
  name = "worm",
  size = 22,
  onClick,
  title,
}) {
  const [popped, setPopped] = useState(false);
  const Tag = onClick ? "button" : "span";

  function handleClick(e) {
    setPopped(true);
    setTimeout(() => setPopped(false), 350);
    onClick?.(e);
  }

  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick ? handleClick : undefined}
      title={title}
      className={`cf-ico cf-ico--${name} ${popped ? "is-popped" : ""}`}
      style={{ width: size, height: size, padding: onClick ? 0 : undefined }}
      aria-hidden={onClick ? undefined : "true"}
    >
      {name === "worm" && (
        <svg viewBox="0 0 32 32">
          <path
            d="M6 21c2-5 6-5 8 0s6 5 8 0 4-5 6-2"
            fill="none"
            stroke="#10b981"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <circle cx="25" cy="17" r="1.3" fill="#064e3b" />
          <path
            d="M24 14l2-3M27 15l2.5-1.5"
            stroke="#10b981"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      )}
      {name === "bolt" && (
        <svg viewBox="0 0 32 32">
          <path d="M18 3L7 18h8l-1 11 11-15h-8l1-11z" fill="#fb7185" />
        </svg>
      )}
      {name === "sparkles" && (
        <svg viewBox="0 0 32 32">
          <path
            d="M16 4l2.6 6.8L25.4 13l-6.8 2.6L16 22.4l-2.6-6.8L6.6 13l6.8-2.2L16 4z"
            fill="#8b5cf6"
          />
        </svg>
      )}
    </Tag>
  );
}