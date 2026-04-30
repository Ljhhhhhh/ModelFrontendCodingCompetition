import { WorkspacePayload } from "./types";

const STORAGE_KEY = "ai-project-command-center-state-v1";

export function saveState(payload: WorkspacePayload): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    console.error("Failed to save state to localStorage");
  }
}

export function loadState(): WorkspacePayload | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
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
    console.error("Failed to clear state from localStorage");
  }
}

function isValidWorkspacePayload(data: unknown): data is WorkspacePayload {
  if (!data || typeof data !== "object") return false;
  const obj = data as Record<string, unknown>;
  if (obj.version !== 1) return false;
  if (!Array.isArray(obj.tasks)) return false;
  if (!Array.isArray(obj.logs)) return false;
  if (obj.theme !== "light" && obj.theme !== "dark") return false;
  return true;
}