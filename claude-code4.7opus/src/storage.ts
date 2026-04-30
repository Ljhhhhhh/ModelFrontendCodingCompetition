import type { WorkspacePayload } from "./types";
import { validateWorkspacePayload } from "./validation";

const STORAGE_KEY = "ai-project-command-center-state-v1";

function getStorage(): Storage | null {
  try {
    if (typeof globalThis === "undefined") return null;
    const w = globalThis as { localStorage?: Storage };
    return w.localStorage ?? null;
  } catch {
    return null;
  }
}

export function saveState(payload: WorkspacePayload): void {
  const storage = getStorage();
  if (!storage) return;
  const validated = validateWorkspacePayload(payload);
  if (!validated.ok) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(validated.payload));
  } catch {
    // ignore storage failures (quota, private mode, etc.)
  }
}

export function loadState(): WorkspacePayload | null {
  const storage = getStorage();
  if (!storage) return null;
  let raw: string | null = null;
  try {
    raw = storage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
  if (raw === null) return null;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  const result = validateWorkspacePayload(parsed);
  if (!result.ok) return null;
  return result.payload;
}

export function clearState(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}

export const __STORAGE_KEY__ = STORAGE_KEY;
