import type { WorkspacePayload } from "./types";
import { DEFAULT_WORKSPACE_PAYLOAD, members } from "./data";
import { validateWorkspacePayload } from "./validation";

export const MOCK_FLAGS = {
  failInitialLoad: false,
  failSave: false,
  failImport: false,
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function randomInRange(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export async function fetchInitialWorkspace(): Promise<WorkspacePayload> {
  await delay(randomInRange(300, 600));
  if (MOCK_FLAGS.failInitialLoad) {
    throw new Error("Mock: failed to load initial workspace");
  }
  return { ...DEFAULT_WORKSPACE_PAYLOAD, tasks: [...DEFAULT_WORKSPACE_PAYLOAD.tasks] };
}

export async function saveWorkspace(
  _payload: WorkspacePayload
): Promise<{ ok: true; savedAt: string }> {
  await delay(randomInRange(200, 500));
  if (MOCK_FLAGS.failSave) {
    throw new Error("Mock: failed to save workspace");
  }
  return { ok: true, savedAt: new Date().toISOString() };
}

export async function importWorkspaceFromJson(
  input: unknown
): Promise<WorkspacePayload> {
  await delay(randomInRange(200, 500));
  if (MOCK_FLAGS.failImport) {
    throw new Error("Mock: failed to import workspace");
  }
  const memberIds = new Set(members.map((m) => m.id));
  const validated = validateWorkspacePayload(input, memberIds);
  if (!validated) {
    throw new Error("Import validation failed: invalid workspace structure");
  }
  return validated;
}
