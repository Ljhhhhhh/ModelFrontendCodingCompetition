import { describe, it, expect } from 'vitest';
import { validateTaskDraft, normalizeTaskDraft } from '../validation';
import { Task } from '../types';
import { members, initialTasks } from '../data';

describe('validation', () => {
  const validTask = initialTasks[0];

  it('should validate valid data without errors', () => {
    const errors = validateTaskDraft(validTask, members);
    expect(Object.keys(errors).length).toBe(0);
  });

  it('should return error if title is empty', () => {
    const errors = validateTaskDraft({ ...validTask, title: '   ' }, members);
    expect(errors.title).toBeDefined();
  });

  it('should return error if title > 80 chars', () => {
    const errors = validateTaskDraft({ ...validTask, title: 'a'.repeat(81) }, members);
    expect(errors.title).toBeDefined();
  });

  it('should return error if description > 500 chars', () => {
    const errors = validateTaskDraft({ ...validTask, description: 'a'.repeat(501) }, members);
    expect(errors.description).toBeDefined();
  });

  it('should return error if progress > 100', () => {
    const errors = validateTaskDraft({ ...validTask, progress: 101 }, members);
    expect(errors.progress).toBeDefined();
  });

  it('should return error if estimateHours < 0', () => {
    const errors = validateTaskDraft({ ...validTask, estimateHours: -1 }, members);
    expect(errors.estimateHours).toBeDefined();
  });

  it('should return error for invalid assigneeId', () => {
    const errors = validateTaskDraft({ ...validTask, assigneeId: 'invalid' }, members);
    expect(errors.assigneeId).toBeDefined();
  });

  it('should return error for invalid date', () => {
    const errors = validateTaskDraft({ ...validTask, dueDate: 'invalid-date' }, members);
    expect(errors.dueDate).toBeDefined();
  });

  it('should return error for too many tags', () => {
    const errors = validateTaskDraft({ ...validTask, tags: ['1','2','3','4','5','6','7'] }, members);
    expect(errors.tags).toBeDefined();
  });

  it('should normalize task draft', () => {
    const draft: any = {
      ...validTask,
      title: ' title ',
      description: ' desc ',
      tags: [' tag ', '', 'tag2'],
      progress: "50",
      estimateHours: "10"
    };
    const normalized = normalizeTaskDraft(draft);
    expect(normalized.title).toBe('title');
    expect(normalized.description).toBe('desc');
    expect(normalized.tags).toEqual(['tag', 'tag2']);
    expect(normalized.progress).toBe(50);
    expect(normalized.estimateHours).toBe(10);
  });
});
