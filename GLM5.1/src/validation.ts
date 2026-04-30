import type { Task, Member, TaskFormField, WorkspacePayload, TaskStatus, Priority, RiskLevel } from './types';
import { members as allMembers, statuses, priorities, riskLevels } from './data';

export function validateTaskDraft(
  draft: Task,
  members: Member[]
): Partial<Record<TaskFormField, string>> {
  const errors: Partial<Record<TaskFormField, string>> = {};
  const t = {
    titleRequired: 'Title is required',
    titleTooLong: 'Title cannot exceed 80 characters',
    descriptionTooLong: 'Description cannot exceed 500 characters',
    progressRange: 'Progress must be between 0 and 100',
    estimateRange: 'Estimate hours must be between 0 and 200',
    assigneeInvalid: 'Invalid assignee',
    dueDateInvalid: 'Invalid due date',
    tagsTooMany: 'Maximum 6 tags allowed',
    tagTooLong: 'Each tag cannot exceed 20 characters',
  };

  if (!draft.title || draft.title.trim().length === 0) {
    errors.title = t.titleRequired;
  } else if (draft.title.length > 80) {
    errors.title = t.titleTooLong;
  }

  if (draft.description && draft.description.length > 500) {
    errors.description = t.descriptionTooLong;
  }

  if (draft.progress < 0 || draft.progress > 100) {
    errors.progress = t.progressRange;
  }

  if (draft.estimateHours < 0 || draft.estimateHours > 200) {
    errors.estimateHours = t.estimateRange;
  }

  if (!members.some((m) => m.id === draft.assigneeId)) {
    errors.assigneeId = t.assigneeInvalid;
  }

  if (!draft.dueDate || isNaN(Date.parse(draft.dueDate))) {
    errors.dueDate = t.dueDateInvalid;
  }

  if (draft.tags.length > 6) {
    errors.tags = t.tagsTooMany;
  } else {
    for (const tag of draft.tags) {
      if (tag.length > 20) {
        errors.tags = t.tagTooLong;
        break;
      }
    }
  }

  return errors;
}

export function normalizeTaskDraft(draft: Task): Task {
  return {
    ...draft,
    title: draft.title.trim(),
    description: draft.description.trim(),
    tags: Array.isArray(draft.tags)
      ? draft.tags.map((t) => (typeof t === 'string' ? t.trim() : String(t))).filter((t) => t.length > 0)
      : [],
  };
}

const VALID_STATUSES: readonly string[] = statuses;
const VALID_PRIORITIES: readonly string[] = priorities;
const VALID_RISK_LEVELS: readonly string[] = riskLevels;
const VALID_MEMBER_IDS = allMembers.map((m) => m.id);

export function validateWorkspacePayload(input: unknown): { valid: true; data: WorkspacePayload } | { valid: false; error: string } {
  if (!input || typeof input !== 'object') {
    return { valid: false, error: 'Invalid workspace data' };
  }

  const obj = input as Record<string, unknown>;

  if (obj.version !== 1) {
    return { valid: false, error: 'Invalid workspace version' };
  }

  if (!Array.isArray(obj.tasks)) {
    return { valid: false, error: 'Invalid task data' };
  }

  if (!Array.isArray(obj.logs)) {
    return { valid: false, error: 'Invalid workspace data' };
  }

  if (obj.theme !== 'light' && obj.theme !== 'dark') {
    return { valid: false, error: 'Invalid theme value' };
  }

  for (const task of obj.tasks as Task[]) {
    if (!task.id || typeof task.id !== 'string') {
      return { valid: false, error: 'Invalid task data' };
    }
    if (!task.title || typeof task.title !== 'string') {
      return { valid: false, error: 'Invalid task data' };
    }
    if (!VALID_STATUSES.includes(task.status)) {
      return { valid: false, error: 'Invalid task status' };
    }
    if (!VALID_PRIORITIES.includes(task.priority)) {
      return { valid: false, error: 'Invalid task priority' };
    }
    if (!VALID_RISK_LEVELS.includes(task.riskLevel)) {
      return { valid: false, error: 'Invalid risk level' };
    }
    if (task.assigneeId && !VALID_MEMBER_IDS.includes(task.assigneeId)) {
      return { valid: false, error: 'Invalid assignee ID' };
    }
  }

  return { valid: true, data: obj as unknown as WorkspacePayload };
}

export type ValidateWorkspaceResult = ReturnType<typeof validateWorkspacePayload>;