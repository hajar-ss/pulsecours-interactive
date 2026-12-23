import { useState } from "react";
import { getProfPin } from "../utils/profPin";

export default function ProfPinModal({ onClose, onSuccess }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pin.trim() === getProfPin()) {
      onSuccess();
    } else {
      setError("Code PIN incorrect.");
    }
  };

  return (
    <div
      className="pin-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Accès Professeur"
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <form className="card pin-modal" onSubmit={handleSubmit}>
        <h3>Accès Console Professeur</h3>
        <p className="muted">Saisis le code PIN pour activer le mode Prof.</p>
        <input
          className="input"
          type="password"
          inputMode="numeric"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="Code PIN"
          aria-label="Code PIN"
          autoFocus
        />
        {error && (
          <p className="notice err" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <button type="submit" className="btn primary">
            Valider
          </button>
          <button type="button" className="btn" onClick={onClose}>
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}
