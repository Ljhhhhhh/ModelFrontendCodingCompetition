import type { WorkspacePayload } from "./types";
import { DEFAULT_WORKSPACE_PAYLOAD } from "./data";

const STORAGE_KEY = "ai-project-command-center-state-v1";

function isValidWorkspacePayload(data: unknown): data is WorkspacePayload {
  if (!data || typeof data !== "object") return false;
  const d = data as Record<string, unknown>;
  if (d.version !== 1) return false;
  if (!Array.isArray(d.tasks)) return false;
  if (!Array.isArray(d.logs)) return false;
  if (d.theme !== "light" && d.theme !== "dark") return false;
  return true;
}

export function saveState(payload: WorkspacePayload): void {
  try {
    if (!isValidWorkspacePayload(payload)) {
      console.error("storage: attempted to save invalid workspace payload");
      return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.error("storage: failed to save state", e);
  }
}

export function loadState(): WorkspacePayload | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    if (!isValidWorkspacePayload(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // silently ignore clear failures
  }
}

export function applyThemeToDOM(theme: "light" | "dark"): void {
  document.documentElement.setAttribute("data-theme", theme);
}

export { STORAGE_KEY, DEFAULT_WORKSPACE_PAYLOAD };
