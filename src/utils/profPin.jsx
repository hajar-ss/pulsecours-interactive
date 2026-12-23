const PROF_UNLOCK_KEY = "pulsecours_prof_unlocked_v1";

export function getProfPin() {
  const envPin = import.meta.env?.VITE_PROF_PIN;
  return typeof envPin === "string" && envPin.trim() ? envPin.trim() : "2026";
}

export function isProfUnlocked() {
  try {
    return sessionStorage.getItem(PROF_UNLOCK_KEY) === "1";
  } catch {
    return false;
  }
}

export function setProfUnlocked(unlocked) {
  try {
    if (unlocked) {
      sessionStorage.setItem(PROF_UNLOCK_KEY, "1");
    } else {
      sessionStorage.removeItem(PROF_UNLOCK_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browser contexts
  }
}