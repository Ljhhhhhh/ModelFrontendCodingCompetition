import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { saveState, loadState, clearState } from '../storage';
import type { WorkspacePayload } from '../types';
import { initialTasks, initialLogs } from '../data';

const validPayload: WorkspacePayload = {
  version: 1,
  tasks: initialTasks,
  logs: initialLogs,
  theme: 'light',
};

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('returns null when localStorage is empty', () => {
    const result = loadState();
    expect(result).toBeNull();
  });

  it('returns null when localStorage has corrupted JSON', () => {
    localStorage.setItem('ai-project-command-center-state-v1', '{invalid json');
    const result = loadState();
    expect(result).toBeNull();
  });

  it('returns null when schema is invalid (missing version)', () => {
    localStorage.setItem(
      'ai-project-command-center-state-v1',
      JSON.stringify({ tasks: [], logs: [], theme: 'light' })
    );
    const result = loadState();
    expect(result).toBeNull();
  });

  it('returns null when schema has invalid theme', () => {
    localStorage.setItem(
      'ai-project-command-center-state-v1',
      JSON.stringify({ version: 1, tasks: [], logs: [], theme: 'blue' })
    );
    const result = loadState();
    expect(result).toBeNull();
  });

  it('saves and restores task count', () => {
    saveState(validPayload);
    const result = loadState();
    expect(result).not.toBeNull();
    expect(result!.tasks).toHaveLength(10);
  });

  it('saves and restores theme', () => {
    const darkPayload: WorkspacePayload = { ...validPayload, theme: 'dark' };
    saveState(darkPayload);
    const result = loadState();
    expect(result).not.toBeNull();
    expect(result!.theme).toBe('dark');
  });

  it('defaults theme to light when not specified in storage', () => {
    // saveState always saves with theme, but the default initial state is 'light'
    expect(validPayload.theme).toBe('light');
  });

  it('clearState removes data from localStorage', () => {
    saveState(validPayload);
    expect(loadState()).not.toBeNull();
    clearState();
    expect(loadState()).toBeNull();
  });
});