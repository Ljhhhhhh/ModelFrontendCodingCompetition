import { buildDefaultWorkspace } from "./data";
import type { WorkspacePayload } from "./types";
import { validateWorkspacePayload } from "./validation";

export const MOCK_FLAGS = {
  failInitialLoad: false,
  failSave: false,
  failImport: false
};

function delay(min: number, max: number): Promise<void> {
  const ms = Math.floor(min + Math.random() * Math.max(1, max - min));
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchInitialWorkspace(): Promise<WorkspacePayload> {
  await delay(300, 600);
  if (MOCK_FLAGS.failInitialLoad) {
    throw new Error("Mock initial load failure");
  }
  return buildDefaultWorkspace();
}

export async function saveWorkspace(payload: WorkspacePayload): Promise<{
  ok: true;
  savedAt: string;
}> {
  await delay(200, 500);
  if (MOCK_FLAGS.failSave) {
    throw new Error("Mock save failure");
  }
  const validated = validateWorkspacePayload(payload);
  if (!validated.ok) {
    throw new Error(`Save rejected: ${validated.error}`);
  }
  return { ok: true, savedAt: new Date().toISOString() };
}

export async function importWorkspaceFromJson(
  input: unknown
): Promise<WorkspacePayload> {
  await delay(200, 500);
  if (MOCK_FLAGS.failImport) {
    throw new Error("Mock import failure");
  }
  const validated = validateWorkspacePayload(input);
  if (!validated.ok) {
    throw new Error(validated.error);
  }
  return validated.payload;
}
