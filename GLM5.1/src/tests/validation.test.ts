import { describe, it, expect } from 'vitest';
import { validateTaskDraft, normalizeTaskDraft, validateWorkspacePayload } from '../validation';
import { initialTasks, members } from '../data';
import type { Task, WorkspacePayload } from '../types';

const validTask: Task = {
  id: 't1',
  title: 'Test task',
  description: 'A test description',
  status: 'Todo',
  priority: 'Medium',
  assigneeId: 'm1',
  tags: ['test'],
  dueDate: '2026-01-20',
  estimateHours: 5,
  progress: 50,
  riskLevel: 'Normal',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

describe('validateTaskDraft', () => {
  it('returns no errors for a valid task', () => {
    const errors = validateTaskDraft(validTask, members);
    expect(Object.keys(errors)).toHaveLength(0);
  });

  it('returns error when title is empty', () => {
    const errors = validateTaskDraft({ ...validTask, title: '' }, members);
    expect(errors.title).toBeTruthy();
  });

  it('returns error when title exceeds 80 characters', () => {
    const errors = validateTaskDraft({ ...validTask, title: 'a'.repeat(81) }, members);
    expect(errors.title).toBeTruthy();
  });

  it('returns error when description exceeds 500 characters', () => {
    const errors = validateTaskDraft({ ...validTask, description: 'a'.repeat(501) }, members);
    expect(errors.description).toBeTruthy();
  });

  it('returns error when progress exceeds 100', () => {
    const errors = validateTaskDraft({ ...validTask, progress: 101 }, members);
    expect(errors.progress).toBeTruthy();
  });

  it('returns error when progress is negative', () => {
    const errors = validateTaskDraft({ ...validTask, progress: -1 }, members);
    expect(errors.progress).toBeTruthy();
  });

  it('returns error when estimateHours is negative', () => {
    const errors = validateTaskDraft({ ...validTask, estimateHours: -1 }, members);
    expect(errors.estimateHours).toBeTruthy();
  });

  it('returns error when estimateHours exceeds 200', () => {
    const errors = validateTaskDraft({ ...validTask, estimateHours: 201 }, members);
    expect(errors.estimateHours).toBeTruthy();
  });

  it('returns error for invalid assigneeId', () => {
    const errors = validateTaskDraft({ ...validTask, assigneeId: 'invalid' }, members);
    expect(errors.assigneeId).toBeTruthy();
  });

  it('returns error for invalid dueDate', () => {
    const errors = validateTaskDraft({ ...validTask, dueDate: 'not-a-date' }, members);
    expect(errors.dueDate).toBeTruthy();
  });

  it('returns error when tags exceed 6', () => {
    const errors = validateTaskDraft({ ...validTask, tags: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] }, members);
    expect(errors.tags).toBeTruthy();
  });

  it('returns error when a tag exceeds 20 characters', () => {
    const errors = validateTaskDraft({ ...validTask, tags: ['a'.repeat(21)] }, members);
    expect(errors.tags).toBeTruthy();
  });
});

describe('normalizeTaskDraft', () => {
  it('trims title', () => {
    const result = normalizeTaskDraft({ ...validTask, title: '  hello  ' });
    expect(result.title).toBe('hello');
  });

  it('trims description', () => {
    const result = normalizeTaskDraft({ ...validTask, description: '  hello  ' });
    expect(result.description).toBe('hello');
  });

  it('trims and filters tags', () => {
    const result = normalizeTaskDraft({ ...validTask, tags: ['  hello  ', '  ', 'world'] });
    expect(result.tags).toEqual(['hello', 'world']);
  });

  it('filters empty tags', () => {
    const result = normalizeTaskDraft({ ...validTask, tags: ['', '  ', 'test'] });
    expect(result.tags).toEqual(['test']);
  });
});

describe('validateWorkspacePayload', () => {
  it('accepts valid payload', () => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: initialTasks,
      logs: [],
      theme: 'light',
    };
    const result = validateWorkspacePayload(payload);
    expect(result.valid).toBe(true);
  });

  it('rejects payload without tasks field', () => {
    const result = validateWorkspacePayload({ version: 1, logs: [], theme: 'light' });
    expect(result.valid).toBe(false);
  });

  it('rejects payload with invalid status', () => {
    const result = validateWorkspacePayload({
      version: 1,
      tasks: [{ ...initialTasks[0], status: 'Invalid' }],
      logs: [],
      theme: 'light',
    });
    expect(result.valid).toBe(false);
  });

  it('rejects payload with invalid assigneeId', () => {
    const result = validateWorkspacePayload({
      version: 1,
      tasks: [{ ...initialTasks[0], assigneeId: 'invalid_id' }],
      logs: [],
      theme: 'light',
    });
    expect(result.valid).toBe(false);
  });

  it('rejects payload with invalid theme', () => {
    const result = validateWorkspacePayload({
      version: 1,
      tasks: initialTasks,
      logs: [],
      theme: 'blue',
    });
    expect(result.valid).toBe(false);
  });

  it('rejects payload with invalid version', () => {
    const result = validateWorkspacePayload({
      version: 2,
      tasks: initialTasks,
      logs: [],
      theme: 'light',
    });
    expect(result.valid).toBe(false);
  });

  it('rejects non-object input', () => {
    const result = validateWorkspacePayload('not an object');
    expect(result.valid).toBe(false);
  });
});