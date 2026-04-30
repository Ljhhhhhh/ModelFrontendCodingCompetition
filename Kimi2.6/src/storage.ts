import { WorkspacePayload, ThemeMode } from "./types";
import { validateWorkspacePayload } from "./validation";

const STORAGE_KEY = "ai-project-command-center-state-v1";

export function saveState(payload: WorkspacePayload): void {
  try {
    if (!validateWorkspacePayload(payload)) return;
    const json = JSON.stringify(payload);
    localStorage.setItem(STORAGE_KEY, json);
  } catch {
    // silently ignore storage errors to avoid crashes
  }
}

export function loadState(): WorkspacePayload | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!validateWorkspacePayload(parsed)) return null;
    return parsed as WorkspacePayload;
  } catch {
    return null;
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

const THEME_KEY = "ai-project-command-center-theme";

export function saveTheme(theme: ThemeMode): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore
  }
}

export function loadTheme(): ThemeMode | null {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    if (raw === "light" || raw === "dark") return raw;
    return null;
  } catch {
    return null;
  }
}
