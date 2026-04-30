import { Task, Member, TaskFormField, WorkspacePayload } from "./types";

export function validateTaskDraft(
  draft: Task,
  members: Member[]
): Partial<Record<TaskFormField, string>> {
  const errors: Partial<Record<TaskFormField, string>> = {};

  if (!draft.title || draft.title.trim().length === 0) {
    errors.title = "Title is required";
  } else if (draft.title.length > 80) {
    errors.title = "Title must be 80 characters or less";
  }

  if (draft.description.length > 500) {
    errors.description = "Description must be 500 characters or less";
  }

  if (typeof draft.progress !== "number" || draft.progress < 0 || draft.progress > 100) {
    errors.progress = "Progress must be between 0 and 100";
  }

  if (typeof draft.estimateHours !== "number" || draft.estimateHours < 0 || draft.estimateHours > 200) {
    errors.estimateHours = "Estimated hours must be between 0 and 200";
  }

  if (!members.find(m => m.id === draft.assigneeId)) {
    errors.assigneeId = "Invalid assignee";
  }

  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(draft.dueDate)) {
    errors.dueDate = "Invalid due date";
  }

  if (draft.tags.length > 6) {
    errors.tags = "Maximum 6 tags allowed";
  }

  for (const tag of draft.tags) {
    if (tag.length > 20) {
      errors.tags = "Each tag must be 20 characters or less";
      break;
    }
  }

  return errors;
}

export function normalizeTaskDraft(draft: Task): Task {
  const tags = draft.tags
    .map(t => t.trim())
    .filter(t => t.length > 0)
    .slice(0, 6);

  return {
    ...draft,
    title: draft.title.trim(),
    description: draft.description.trim(),
    tags,
    estimateHours: Number(draft.estimateHours) || 0,
    progress: Number(draft.progress) || 0
  };
}

export function validateWorkspacePayload(input: unknown): WorkspacePayload | null {
  if (!input || typeof input !== "object") return null;
  const data = input as Record<string, unknown>;
  if (data.version !== 1) return null;
  if (!Array.isArray(data.tasks)) return null;
  if (!Array.isArray(data.logs)) return null;
  if (data.theme !== "light" && data.theme !== "dark") return null;
  return {
    version: 1,
    tasks: data.tasks,
    logs: data.logs,
    theme: data.theme
  };
}