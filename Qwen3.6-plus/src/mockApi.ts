import { WorkspacePayload } from "./types";
import { initialTasks, initialLogs, members } from "./data";
import { validateWorkspacePayload } from "./validation";

export const MOCK_FLAGS = {
  failInitialLoad: false,
  failSave: false,
  failImport: false,
};

function delay(min: number, max: number): Promise<void> {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchInitialWorkspace(): Promise<WorkspacePayload> {
  await delay(300, 600);

  if (MOCK_FLAGS.failInitialLoad) {
    throw new Error("Mock: Failed to fetch initial workspace");
  }

  return {
    version: 1,
    tasks: initialTasks,
    logs: initialLogs,
    theme: "light",
  };
}

export async function saveWorkspace(payload: WorkspacePayload): Promise<{ ok: true; savedAt: string }> {
  await delay(200, 500);

  if (MOCK_FLAGS.failSave) {
    throw new Error("Mock: Failed to save workspace");
  }

  return {
    ok: true,
    savedAt: new Date().toISOString(),
  };
}

export async function importWorkspaceFromJson(input: unknown): Promise<WorkspacePayload> {
  await delay(200, 500);

  if (MOCK_FLAGS.failImport) {
    throw new Error("Mock: Failed to import workspace");
  }

  return validateWorkspacePayload(input);
}
