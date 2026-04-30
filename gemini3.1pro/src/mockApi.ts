import { WorkspacePayload, Task } from "./types";
import { initialTasks, initialLogs } from "./data";
import { validateTaskDraft } from "./validation";
import { members } from "./data";

export const MOCK_FLAGS = {
  failInitialLoad: false,
  failSave: false,
  failImport: false
};

const delay = (min: number, max: number) =>
  new Promise((resolve) => setTimeout(resolve, Math.random() * (max - min) + min));

export async function fetchInitialWorkspace(): Promise<WorkspacePayload> {
  await delay(300, 600);
  if (MOCK_FLAGS.failInitialLoad) {
    throw new Error("Simulated network error during initial load");
  }
  return {
    version: 1,
    tasks: initialTasks,
    logs: initialLogs,
    theme: "light"
  };
}

export async function saveWorkspace(payload: WorkspacePayload): Promise<{ ok: true; savedAt: string }> {
  await delay(200, 500);
  if (MOCK_FLAGS.failSave) {
    throw new Error("Simulated network error during save");
  }
  return { ok: true, savedAt: new Date().toISOString() };
}

export async function importWorkspaceFromJson(input: unknown): Promise<WorkspacePayload> {
  await delay(200, 500);
  if (MOCK_FLAGS.failImport) {
    throw new Error("Simulated network error during import");
  }

  if (!input || typeof input !== "object") {
    throw new Error("Invalid format: input is not an object");
  }

  const data = input as any;

  if (data.version !== 1) {
    throw new Error("Unsupported or missing version");
  }

  if (!Array.isArray(data.tasks)) {
    throw new Error("Missing or invalid tasks array");
  }

  // Validate tasks
  for (const t of data.tasks) {
    const errors = validateTaskDraft(t as Task, members);
    if (Object.keys(errors).length > 0) {
      throw new Error(`Invalid task data: ${t.id || 'unknown'}`);
    }
  }

  // Just a basic structural check for logs
  if (data.logs && !Array.isArray(data.logs)) {
    throw new Error("Logs must be an array if provided");
  }

  return {
    version: 1,
    tasks: data.tasks as Task[],
    logs: (data.logs || []) as any[],
    theme: data.theme === "dark" || data.theme === "light" ? data.theme : "light"
  };
}
