import { Task, TaskFormField, Member, WorkspacePayload, TaskStatus, Priority, RiskLevel } from "./types";
import { i18n } from "./i18n";

const VALID_STATUSES: TaskStatus[] = ["Backlog", "Todo", "In Progress", "Review", "Done"];
const VALID_PRIORITIES: Priority[] = ["Low", "Medium", "High", "Urgent"];
const VALID_RISK_LEVELS: RiskLevel[] = ["Normal", "At Risk", "Blocked"];

export function validateWorkspacePayload(data: unknown): WorkspacePayload {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid workspace payload: not an object");
  }

  const p = data as Record<string, unknown>;

  if (p.version !== 1) {
    throw new Error("Invalid workspace payload: invalid version");
  }

  if (!Array.isArray(p.tasks)) {
    throw new Error("Invalid workspace payload: tasks must be an array");
  }

  if (!Array.isArray(p.logs)) {
    throw new Error("Invalid workspace payload: logs must be an array");
  }

  if (p.theme !== "light" && p.theme !== "dark") {
    throw new Error("Invalid workspace payload: invalid theme");
  }

  for (const task of p.tasks) {
    if (!task || typeof task !== "object") {
      throw new Error("Invalid task in workspace payload");
    }
    const t = task as Record<string, unknown>;
    if (typeof t.id !== "string") throw new Error("Invalid task: missing id");
    if (typeof t.title !== "string") throw new Error("Invalid task: missing title");
    if (typeof t.description !== "string") throw new Error("Invalid task: missing description");
    if (!VALID_STATUSES.includes(t.status as TaskStatus)) throw new Error(`Invalid task status: ${t.status}`);
    if (!VALID_PRIORITIES.includes(t.priority as Priority)) throw new Error(`Invalid task priority: ${t.priority}`);
    if (typeof t.assigneeId !== "string") throw new Error("Invalid task: missing assigneeId");
    if (!Array.isArray(t.tags)) throw new Error("Invalid task: tags must be an array");
    if (typeof t.dueDate !== "string") throw new Error("Invalid task: missing dueDate");
    if (typeof t.estimateHours !== "number") throw new Error("Invalid task: estimateHours must be a number");
    if (typeof t.progress !== "number") throw new Error("Invalid task: progress must be a number");
    if (!VALID_RISK_LEVELS.includes(t.riskLevel as RiskLevel)) throw new Error(`Invalid task risk level: ${t.riskLevel}`);
    if (typeof t.createdAt !== "string") throw new Error("Invalid task: missing createdAt");
    if (typeof t.updatedAt !== "string") throw new Error("Invalid task: missing updatedAt");
  }

  for (const log of p.logs) {
    if (!log || typeof log !== "object") {
      throw new Error("Invalid log in workspace payload");
    }
    const l = log as Record<string, unknown>;
    if (typeof l.id !== "string") throw new Error("Invalid log: missing id");
    if (typeof l.type !== "string") throw new Error("Invalid log: missing type");
    if (typeof l.message !== "string") throw new Error("Invalid log: missing message");
    if (typeof l.timestamp !== "string") throw new Error("Invalid log: missing timestamp");
  }

  return p as unknown as WorkspacePayload;
}

export function validateTaskDraft(
  draft: Task,
  members: Member[]
): Partial<Record<TaskFormField, string>> {
  const errors: Partial<Record<TaskFormField, string>> = {};

  if (!draft.title || draft.title.trim().length === 0) {
    errors.title = i18n.formErrors.titleRequired;
  } else if (draft.title.length > 80) {
    errors.title = i18n.formErrors.titleTooLong;
  }

  if (draft.description.length > 500) {
    errors.description = i18n.formErrors.descriptionTooLong;
  }

  if (draft.progress < 0 || draft.progress > 100) {
    errors.progress = i18n.formErrors.progressInvalid;
  }

  if (draft.estimateHours < 0 || draft.estimateHours > 200) {
    errors.estimateHours = i18n.formErrors.estimateHoursInvalid;
  }

  if (!members.some((m) => m.id === draft.assigneeId)) {
    errors.assigneeId = i18n.formErrors.assigneeInvalid;
  }

  if (draft.dueDate) {
    const d = new Date(draft.dueDate);
    if (isNaN(d.getTime())) {
      errors.dueDate = i18n.formErrors.dueDateInvalid;
    }
  } else {
    errors.dueDate = i18n.formErrors.dueDateInvalid;
  }

  const tags = Array.isArray(draft.tags) ? draft.tags : [];
  if (tags.length > 6) {
    errors.tags = i18n.formErrors.tagsTooMany;
  } else {
    for (const tag of tags) {
      if (tag.length > 20) {
        errors.tags = i18n.formErrors.tagTooLong;
        break;
      }
    }
  }

  return errors;
}

export function normalizeTaskDraft(draft: Task): Task {
  const normalizedTags = Array.isArray(draft.tags)
    ? draft.tags
        .map((t) => (typeof t === "string" ? t.trim() : String(t).trim()))
        .filter((t) => t.length > 0)
    : [];

  return {
    ...draft,
    title: typeof draft.title === "string" ? draft.title.trim() : "",
    description: typeof draft.description === "string" ? draft.description.trim() : "",
    tags: normalizedTags,
    estimateHours: typeof draft.estimateHours === "number" ? draft.estimateHours : 0,
    progress: typeof draft.progress === "number" ? draft.progress : 0,
  };
}
