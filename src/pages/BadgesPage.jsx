import { useCourse } from "../context/CourseContext";

export default function BadgesPage() {
  const { badges } = useCourse();

  return (
    <section className="card">
      <h2>Badges de participation</h2>
      <div className="badges">
        {badges.map((b) => (
          <span key={b.label} className={b.unlocked ? "badge unlocked" : "badge"}>
            {b.unlocked ? "✓ " : "○ "}
            {b.label}
          </span>
        ))}
      </div>
    </section>
  );
}