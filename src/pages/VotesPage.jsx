import { useCourse } from "../context/CourseContext";

export default function VotesPage() {
  const { parts, activePartId, votedPartIds, handleVoteReview } = useCourse();

  return (
    <section className="card">
      <h2>Participation &amp; Votes</h2>
      <p className="muted">
        Partie active :{" "}
        <strong>{parts.find((p) => p.id === activePartId)?.title}</strong>
      </p>
      <ul className="vote-list">
        {parts.map((part) => (
          <li key={part.id} className="vote-row">
            <div>
              <strong>{part.title}</strong>
              <div className="muted">{part.votes} votes « Revoir la partie »</div>
            </div>
            <button
              disabled={votedPartIds.includes(part.id)}
              onClick={() => handleVoteReview(part.id)}
            >
              {votedPartIds.includes(part.id) ? "Voté" : "Revoir la partie"}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}