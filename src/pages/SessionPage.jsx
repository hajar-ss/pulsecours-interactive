import { Link } from "react-router-dom";
import { useCourse } from "../context/CourseContext";

export default function SessionPage() {
  const { parts, activePartId, quizLive, score, badges } = useCourse();
  const activePart = parts.find((p) => p.id === activePartId);
  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <section className="card">
      <h1>Un cours qui participe, pas un PDF qui défile</h1>
      <p className="muted">
        Partie active : <strong>{activePart?.title}</strong> · Quiz :{" "}
        <strong>{quizLive ? "En direct" : "En pause"}</strong>
      </p>
      <div className="quick-links">
        <Link className="cta-link" to="/quiz">Aller au Quiz ({score}/2)</Link>
        <Link className="cta-link" to="/votes">Voter « Revoir »</Link>
        <Link className="cta-link" to="/bug-hunt">Défi Bug Hunt</Link>
        <Link className="cta-link" to="/badges">Badges ({unlockedCount}/3)</Link>
      </div>
    </section>
  );
}