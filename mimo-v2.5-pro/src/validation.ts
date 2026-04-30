import type {
  Task,
  Member,
  TaskFormField,
  WorkspacePayload,
  TaskStatus,
  Priority,
  RiskLevel,
  ThemeMode,
} from "./types";
import { statuses, priorities, riskLevels } from "./data";

const VALID_STATUSES: readonly string[] = statuses;
const VALID_PRIORITIES: readonly string[] = priorities;
const VALID_RISKS: readonly string[] = riskLevels;
const VALID_THEMES: readonly string[] = ["dark", "light"];

export function validateWorkspacePayload(input: unknown): input is WorkspacePayload {
  if (!input || typeof input !== "object") return false;
  const obj = input as Record<string, unknown>;
  if (obj.version !== 1) return false;
  if (!Array.isArray(obj.tasks)) return false;
  if (!Array.isArray(obj.logs)) return false;
  if (obj.theme !== "dark" && obj.theme !== "light") return false;
  for (const task of obj.tasks as Record<string, unknown>[]) {
    if (typeof task.id !== "string") return false;
    if (typeof task.title !== "string") return false;
    if (typeof task.description !== "string") return false;
    if (!VALID_STATUSES.includes(task.status as string)) return false;
    if (!VALID_PRIORITIES.includes(task.priority as string)) return false;
    if (typeof task.assigneeId !== "string") return false;
    if (!Array.isArray(task.tags)) return false;
    if (typeof task.dueDate !== "string") return false;
    if (typeof task.estimateHours !== "number") return false;
    if (typeof task.progress !== "number") return false;
    if (!VALID_RISKS.includes(task.riskLevel as string)) return false;
    if (typeof task.createdAt !== "string") return false;
    if (typeof task.updatedAt !== "string") return false;
  }
  for (const log of obj.logs as Record<string, unknown>[]) {
    if (typeof log.id !== "string") return false;
    if (typeof log.type !== "string") return false;
    if (typeof log.message !== "string") return false;
    if (typeof log.timestamp !== "string") return false;
  }
  return true;
}

export function validateTaskDraft(
  draft: Task,
  members: Member[]
): Partial<Record<TaskFormField, string>> {
  const errors: Partial<Record<TaskFormField, string>> = {};

  if (!draft.title || draft.title.trim().length === 0) {
    errors.title = "Title is required";
  } else if (draft.title.trim().length > 80) {
    errors.title = "Title must be 80 characters or fewer";
  }

  if (draft.description && draft.description.length > 500) {
    errors.description = "Description must be 500 characters or fewer";
  }

  if (draft.progress < 0 || draft.progress > 100) {
    errors.progress = "Progress must be between 0 and 100";
  }

  if (draft.estimateHours < 0 || draft.estimateHours > 200) {
    errors.estimateHours = "Estimate must be between 0 and 200";
  }

  if (!members.some((m) => m.id === draft.assigneeId)) {
    errors.assigneeId = "Invalid assignee";
  }

  const date = new Date(draft.dueDate);
  if (isNaN(date.getTime())) {
    errors.dueDate = "Invalid date";
  }

  if (draft.tags.length > 6) {
    errors.tags = "Maximum 6 tags allowed";
  }

  for (const tag of draft.tags) {
    if (tag.length > 20) {
      errors.tags = "Each tag must be 20 characters or fewer";
      break;
    }
  }

  return errors;
}

export function normalizeTaskDraft(draft: Task): Task {
  return {
    ...draft,
    title: draft.title.trim(),
    description: draft.description.trim(),
    tags: draft.tags
      .map((t) => t.trim())
      .filter((t) => t.length > 0),
    progress: Number(draft.progress),
    estimateHours: Number(draft.estimateHours),
  };
}
