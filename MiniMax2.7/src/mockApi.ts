import { WorkspacePayload } from "./types";
import { initialTasks, initialLogs } from "./data";

export const MOCK_FLAGS = {
  failInitialLoad: false,
  failSave: false,
  failImport: false
};

function delay(min: number, max: number): Promise<void> {
  const ms = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, ms));
}

export async function fetchInitialWorkspace(): Promise<WorkspacePayload> {
  await delay(300, 600);
  if (MOCK_FLAGS.failInitialLoad) {
    throw new Error("Failed to fetch initial workspace");
  }
  return {
    version: 1 as const,
    tasks: initialTasks,
    logs: initialLogs,
    theme: "light" as const
  };
}

export async function saveWorkspace(_payload: WorkspacePayload): Promise<{ ok: true; savedAt: string }> {
  await delay(200, 500);
  if (MOCK_FLAGS.failSave) {
    throw new Error("Failed to save workspace");
  }
  return {
    ok: true as const,
    savedAt: new Date().toISOString()
  };
}

export async function importWorkspaceFromJson(input: unknown): Promise<WorkspacePayload> {
  await delay(200, 500);
  if (MOCK_FLAGS.failImport) {
    throw new Error("Failed to import workspace");
  }
  if (!input || typeof input !== "object") {
    throw new Error("Invalid input");
  }
  const data = input as Record<string, unknown>;
  if (data.version !== 1) {
    throw new Error("Invalid version");
  }
  if (!Array.isArray(data.tasks)) {
    throw new Error("Missing tasks array");
  }
  if (!Array.isArray(data.logs)) {
    throw new Error("Missing logs array");
  }
  if (data.theme !== "light" && data.theme !== "dark") {
    throw new Error("Invalid theme");
  }
  return {
    version: 1,
    tasks: data.tasks as WorkspacePayload["tasks"],
    logs: data.logs as WorkspacePayload["logs"],
    theme: data.theme as WorkspacePayload["theme"]
  };
}