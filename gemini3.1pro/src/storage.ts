import { WorkspacePayload } from "./types";

const STORAGE_KEY = "ai-project-command-center-state-v1";

export function saveState(payload: WorkspacePayload): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {
    console.error("Failed to save state to localStorage", e);
  }
}

export function loadState(): WorkspacePayload | null {
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) return null;
    
    const data = JSON.parse(serialized);
    
    // Basic schema check
    if (
      data &&
      data.version === 1 &&
      Array.isArray(data.tasks) &&
      Array.isArray(data.logs) &&
      (data.theme === "light" || data.theme === "dark")
    ) {
      return data as WorkspacePayload;
    }
    return null;
  } catch (e) {
    console.error("Failed to parse state from localStorage", e);
    return null;
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error("Failed to clear state from localStorage", e);
  }
}
