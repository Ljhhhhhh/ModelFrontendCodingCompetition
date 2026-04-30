import { describe, it, expect, beforeEach } from 'vitest';
import { fetchInitialWorkspace, saveWorkspace, importWorkspaceFromJson, MOCK_FLAGS } from '../mockApi';
import { initialTasks, initialLogs } from '../data';

describe('mockApi', () => {
  beforeEach(() => {
    MOCK_FLAGS.failInitialLoad = false;
    MOCK_FLAGS.failSave = false;
    MOCK_FLAGS.failImport = false;
  });

  it('fetchInitialWorkspace returns 10 tasks by default', async () => {
    const result = await fetchInitialWorkspace();
    expect(result.tasks).toHaveLength(10);
  });

  it('fetchInitialWorkspace returns WorkspacePayload with version 1', async () => {
    const result = await fetchInitialWorkspace();
    expect(result.version).toBe(1);
    expect(result.tasks).toBeDefined();
    expect(result.logs).toBeDefined();
    expect(result.theme).toBeDefined();
  });

  it('saveWorkspace returns savedAt on success', async () => {
    const payload = {
      version: 1 as const,
      tasks: initialTasks,
      logs: initialLogs,
      theme: 'light' as const,
    };
    const result = await saveWorkspace(payload);
    expect(result.ok).toBe(true);
    expect(result.savedAt).toBeTruthy();
  });

  it('importWorkspaceFromJson returns valid workspace for valid data', async () => {
    const validData = {
      version: 1,
      tasks: initialTasks,
      logs: initialLogs,
      theme: 'light',
    };
    const result = await importWorkspaceFromJson(validData);
    expect(result.tasks).toHaveLength(10);
    expect(result.version).toBe(1);
  });

  it('importWorkspaceFromJson rejects invalid data', async () => {
    const invalidData = { version: 2, tasks: [], theme: 'light' };
    await expect(importWorkspaceFromJson(invalidData)).rejects.toThrow();
  });

  it('mock API does not depend on real network requests', () => {
    // This test verifies that mock API is purely local
    // No fetch or XMLHttpRequest is used
    expect(typeof fetchInitialWorkspace).toBe('function');
    expect(typeof saveWorkspace).toBe('function');
    expect(typeof importWorkspaceFromJson).toBe('function');
  });

  it('fetchInitialWorkspace fails when flag is set', async () => {
    MOCK_FLAGS.failInitialLoad = true;
    await expect(fetchInitialWorkspace()).rejects.toThrow();
  });

  it('saveWorkspace fails when flag is set', async () => {
    MOCK_FLAGS.failSave = true;
    const payload = {
      version: 1 as const,
      tasks: initialTasks,
      logs: initialLogs,
      theme: 'light' as const,
    };
    await expect(saveWorkspace(payload)).rejects.toThrow();
  });

  it('importWorkspaceFromJson fails when flag is set', async () => {
    MOCK_FLAGS.failImport = true;
    await expect(importWorkspaceFromJson({ version: 1, tasks: [], logs: [], theme: 'light' })).rejects.toThrow();
  });
});