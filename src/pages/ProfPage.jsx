import { useCourse } from "../context/CourseContext";

export default function ProfPage() {
  const {
    parts,
    activePartId,
    setActivePartId,
    quizLive,
    setQuizLive,
    handleExportSummary,
  } = useCourse();

  return (
    <section className="card">
      <h2>Console Professeur</h2>
      <div className="prof-actions">
        <button onClick={() => setQuizLive((v) => !v)}>
          {quizLive ? "Mettre le Quiz en pause" : "Lancer le Quiz Live"}
        </button>
        <button onClick={handleExportSummary}>Exporter JSON (Rapport)</button>
      </div>
      <div className="part-selector">
        {parts.map((part) => (
          <button
            key={part.id}
            className={part.id === activePartId ? "chip selected" : "chip"}
            onClick={() => setActivePartId(part.id)}
          >
            {part.title} ({part.votes} votes)
          </button>
        ))}
      </div>
    </section>
  );
}