import type { WorkspacePayload } from "./types";
import { initialTasks, initialLogs } from "./data";
import { validateWorkspacePayload } from "./validation";

export const MOCK_FLAGS = {
  failInitialLoad: false,
  failSave: false,
  failImport: false,
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomDelay(min: number, max: number): Promise<void> {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return delay(ms);
}

const defaultPayload: WorkspacePayload = {
  version: 1,
  tasks: initialTasks,
  logs: initialLogs,
  theme: "light",
};

export async function fetchInitialWorkspace(): Promise<WorkspacePayload> {
  await randomDelay(300, 600);
  if (MOCK_FLAGS.failInitialLoad) {
    throw new Error("Failed to load workspace from server");
  }
  return { ...defaultPayload, tasks: [...defaultPayload.tasks], logs: [...defaultPayload.logs] };
}

export async function saveWorkspace(
  payload: WorkspacePayload
): Promise<{ ok: true; savedAt: string }> {
  await randomDelay(200, 500);
  if (MOCK_FLAGS.failSave) {
    throw new Error("Failed to save workspace");
  }
  return { ok: true, savedAt: new Date().toISOString() };
}

export async function importWorkspaceFromJson(
  input: unknown
): Promise<WorkspacePayload> {
  await randomDelay(200, 500);
  if (MOCK_FLAGS.failImport) {
    throw new Error("Failed to import workspace");
  }
  if (!validateWorkspacePayload(input)) {
    throw new Error("Invalid workspace data structure");
  }
  return input;
}
