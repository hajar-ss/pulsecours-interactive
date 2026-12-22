import { useState } from "react";
import { getProfPin } from "../utils/profPin";

export default function ProfPinModal({ open, onClose, onSuccess }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pin.trim() === getProfPin()) {
      setError("");
      setPin("");
      onSuccess();
    } else {
      setError("Code PIN incorrect.");
    }
  };

  return (
    <div className="pin-backdrop" role="dialog" aria-modal="true" aria-label="Accès Professeur">
      <form className="card pin-modal" onSubmit={handleSubmit}>
        <h3>Accès Console Professeur</h3>
        <p className="muted">Saisis le code PIN léger pour activer le mode Prof.</p>
        <input
          type="password"
          inputMode="numeric"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="Ex: 2026"
          autoFocus
        />
        {error && <p className="bughunt-feedback err">{error}</p>}
        <div className="prof-actions">
          <button type="submit" className="vote-btn voted">
            Valider
          </button>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              setPin("");
              setError("");
              onClose();
            }}
          >
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}