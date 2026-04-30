import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { saveState, loadState, clearState } from '../storage';
import { WorkspacePayload } from '../types';

describe('storage', () => {
  beforeEach(() => {
    clearState();
  });

  afterEach(() => {
    clearState();
  });

  it('should return null if localstorage is empty', () => {
    expect(loadState()).toBeNull();
  });

  it('should return null if JSON is corrupted', () => {
    localStorage.setItem("ai-project-command-center-state-v1", "{ invalid: json");
    expect(loadState()).toBeNull();
  });

  it('should return null if schema is invalid', () => {
    localStorage.setItem("ai-project-command-center-state-v1", JSON.stringify({ version: 2 }));
    expect(loadState()).toBeNull();
  });

  it('should save and load valid state', () => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: [{ id: '1' } as any],
      logs: [],
      theme: 'dark'
    };
    saveState(payload);
    const loaded = loadState();
    expect(loaded).toBeDefined();
    expect(loaded?.tasks.length).toBe(1);
    expect(loaded?.theme).toBe('dark');
  });
});
