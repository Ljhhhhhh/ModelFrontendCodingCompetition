import type { WorkspacePayload } from './types';
import { initialTasks, initialLogs } from './data';
import { validateWorkspacePayload } from './validation';

function randomDelay(min: number, max: number): Promise<void> {
  const ms = min + Math.random() * (max - min);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const MOCK_FLAGS = {
  failInitialLoad: false,
  failSave: false,
  failImport: false,
};

function getDefaultWorkspace(): WorkspacePayload {
  return {
    version: 1,
    tasks: JSON.parse(JSON.stringify(initialTasks)),
    logs: JSON.parse(JSON.stringify(initialLogs)),
    theme: 'light',
  };
}

export async function fetchInitialWorkspace(): Promise<WorkspacePayload> {
  await randomDelay(300, 600);
  if (MOCK_FLAGS.failInitialLoad) {
    throw new Error('Mock: Failed to load initial workspace');
  }
  return getDefaultWorkspace();
}

export async function saveWorkspace(payload: WorkspacePayload): Promise<{
  ok: true;
  savedAt: string;
}> {
  await randomDelay(200, 500);
  if (MOCK_FLAGS.failSave) {
    throw new Error('Mock: Failed to save workspace');
  }
  return { ok: true, savedAt: new Date().toISOString() };
}

export async function importWorkspaceFromJson(input: unknown): Promise<WorkspacePayload> {
  await randomDelay(200, 500);
  if (MOCK_FLAGS.failImport) {
    throw new Error('Mock: Failed to import workspace');
  }
  const result = validateWorkspacePayload(input);
  if (!result.valid) {
    throw new Error(result.error);
  }
  return result.data;
}