import { createDefaultWorkspace } from "./data";
import type { WorkspacePayload } from "./types";
import { assertWorkspacePayload } from "./validation";

export const MOCK_FLAGS = {
  failInitialLoad: false,
  failSave: false,
  failImport: false
};

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

export async function fetchInitialWorkspace(): Promise<WorkspacePayload> {
  await delay(320);
  if (MOCK_FLAGS.failInitialLoad) {
    throw new Error("Initial workspace load failed.");
  }
  return createDefaultWorkspace("light");
}

export async function saveWorkspace(payload: WorkspacePayload): Promise<{
  ok: true;
  savedAt: string;
}> {
  await delay(240);
  if (MOCK_FLAGS.failSave) {
    throw new Error("Workspace save failed.");
  }
  assertWorkspacePayload(payload);
  return {
    ok: true,
    savedAt: new Date().toISOString()
  };
}

export async function importWorkspaceFromJson(input: unknown): Promise<WorkspacePayload> {
  await delay(220);
  if (MOCK_FLAGS.failImport) {
    throw new Error("Workspace import failed.");
  }
  return assertWorkspacePayload(input);
}
