import { WorkspacePayload } from "./types";
import { initialTasks, initialLogs } from "./data";
import { validateWorkspacePayload } from "./validation";

export const MOCK_FLAGS = {
  failInitialLoad: false,
  failSave: false,
  failImport: false,
};

function delay(min: number, max: number) {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export async function fetchInitialWorkspace(): Promise<WorkspacePayload> {
  await delay(300, 600);
  if (MOCK_FLAGS.failInitialLoad) {
    throw new Error("Mock initial load failure");
  }
  return {
    version: 1,
    tasks: initialTasks,
    logs: initialLogs,
    theme: "light",
  };
}

export async function saveWorkspace(_payload: WorkspacePayload): Promise<{
  ok: true;
  savedAt: string;
}> {
  await delay(200, 500);
  if (MOCK_FLAGS.failSave) {
    throw new Error("Mock save failure");
  }
  return { ok: true, savedAt: new Date().toISOString() };
}

export async function importWorkspaceFromJson(input: unknown): Promise<WorkspacePayload> {
  await delay(200, 500);
  if (MOCK_FLAGS.failImport) {
    throw new Error("Mock import failure");
  }
  if (!validateWorkspacePayload(input)) {
    throw new Error("Invalid workspace payload");
  }
  return input as WorkspacePayload;
}
