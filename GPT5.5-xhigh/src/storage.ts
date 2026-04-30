import type { WorkspacePayload } from "./types";
import { validateWorkspacePayload } from "./validation";

export const STORAGE_KEY = "ai-project-command-center-state-v1";

function getStorage(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

export function saveState(payload: WorkspacePayload): void {
  const storage = getStorage();
  if (!storage) {
    return;
  }

  const result = validateWorkspacePayload(payload);
  if (!result.ok) {
    return;
  }

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(result.value));
  } catch {
    return;
  }
}

export function loadState(): WorkspacePayload | null {
  const storage = getStorage();
  if (!storage) {
    return null;
  }

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as unknown;
    const result = validateWorkspacePayload(parsed);
    return result.ok ? result.value : null;
  } catch {
    return null;
  }
}

export function clearState(): void {
  const storage = getStorage();
  if (!storage) {
    return;
  }

  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    return;
  }
}
