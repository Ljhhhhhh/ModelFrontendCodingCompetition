import type { WorkspacePayload } from "./types";
import { validateWorkspacePayload } from "./validation";

const STORAGE_KEY = "ai-project-command-center-state-v1";

export function saveState(payload: WorkspacePayload): void {
  try {
    const json = JSON.stringify(payload);
    localStorage.setItem(STORAGE_KEY, json);
  } catch {
    // storage write failed silently
  }
}

export function loadState(): WorkspacePayload | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (validateWorkspacePayload(parsed)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage clear failed silently
  }
}
