import type { WorkspacePayload } from './types';

const STORAGE_KEY = 'ai-project-command-center-state-v1';

export function saveState(payload: WorkspacePayload): void {
  try {
    const json = JSON.stringify(payload);
    localStorage.setItem(STORAGE_KEY, json);
  } catch {
    // storage write failure should not crash the app
  }
}

export function loadState(): WorkspacePayload | null {
  try {
    const json = localStorage.getItem(STORAGE_KEY);
    if (!json) return null;
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return null;
    if (parsed.version !== 1) return null;
    if (!Array.isArray(parsed.tasks)) return null;
    if (!Array.isArray(parsed.logs)) return null;
    if (parsed.theme !== 'light' && parsed.theme !== 'dark') return null;
    return parsed as WorkspacePayload;
  } catch {
    return null;
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // storage removal failure should not crash the app
  }
}