import { describe, it, expect } from 'vitest';
import { fetchInitialWorkspace, saveWorkspace, importWorkspaceFromJson } from '../mockApi';
import { initialTasks } from '../data';

describe('mockApi', () => {
  it('fetchInitialWorkspace should return initial data', async () => {
    const data = await fetchInitialWorkspace();
    expect(data.tasks.length).toBe(10);
    expect(data.version).toBe(1);
  });

  it('saveWorkspace should return savedAt', async () => {
    const res = await saveWorkspace({ version: 1, tasks: [], logs: [], theme: 'light' });
    expect(res.ok).toBe(true);
    expect(res.savedAt).toBeDefined();
  });

  it('importWorkspaceFromJson should accept valid data', async () => {
    const payload = {
      version: 1,
      tasks: initialTasks,
      logs: [],
      theme: 'dark'
    };
    const res = await importWorkspaceFromJson(payload);
    expect(res.tasks.length).toBe(10);
    expect(res.theme).toBe('dark');
  });

  it('importWorkspaceFromJson should reject invalid schema', async () => {
    await expect(importWorkspaceFromJson({ version: 2 })).rejects.toThrow('Unsupported or missing version');
    await expect(importWorkspaceFromJson({ version: 1 })).rejects.toThrow('Missing or invalid tasks array');
  });
});
