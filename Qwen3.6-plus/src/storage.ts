import { WorkspacePayload, ThemeMode } from "./types";

const STORAGE_KEY = "ai-project-command-center-state-v1";

export function saveState(payload: WorkspacePayload): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Storage write failed, silently ignore
  }
}

export function loadState(): WorkspacePayload | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);

    if (
      !parsed ||
      typeof parsed !== "object" ||
      parsed.version !== 1 ||
      !Array.isArray(parsed.tasks) ||
      !Array.isArray(parsed.logs) ||
      (parsed.theme !== "light" && parsed.theme !== "dark")
    ) {
      return null;
    }

    return parsed as WorkspacePayload;
  } catch {
    return null;
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage clear failed, silently ignore
  }
}

export function loadTheme(): ThemeMode {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return "light";
    const parsed = JSON.parse(raw);
    if (parsed && parsed.theme === "dark") return "dark";
    return "light";
  } catch {
    return "light";
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    const existing = loadState();
    if (existing) {
      saveState({ ...existing, theme });
    } else {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        parsed.theme = theme;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      }
    }
  } catch {
    // Storage write failed, silently ignore
  }
}
