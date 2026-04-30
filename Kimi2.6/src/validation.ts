import { Task, Member, TaskFormField, WorkspacePayload } from "./types";
import { statuses, priorities, riskLevels, members } from "./data";

export function validateTaskDraft(
  draft: Task,
  memberList: Member[]
): Partial<Record<TaskFormField, string>> {
  const errors: Partial<Record<TaskFormField, string>> = {};

  const title = (draft.title ?? "").trim();
  if (!title) {
    errors.title = "Title is required";
  } else if (title.length > 80) {
    errors.title = "Title must be 80 characters or less";
  }

  if ((draft.description ?? "").length > 500) {
    errors.description = "Description must be 500 characters or less";
  }

  if (typeof draft.progress !== "number" || draft.progress < 0 || draft.progress > 100) {
    errors.progress = "Progress must be between 0 and 100";
  }

  if (typeof draft.estimateHours !== "number" || draft.estimateHours < 0 || draft.estimateHours > 200) {
    errors.estimateHours = "Estimate must be between 0 and 200";
  }

  if (!memberList.some((m) => m.id === draft.assigneeId)) {
    errors.assigneeId = "Invalid assignee";
  }

  if (!/\d{4}-\d{2}-\d{2}/.test(draft.dueDate) || Number.isNaN(Date.parse(draft.dueDate))) {
    errors.dueDate = "Invalid date";
  }

  const tags = Array.isArray(draft.tags) ? draft.tags : [];
  if (tags.length > 6) {
    errors.tags = "Maximum 6 tags allowed";
  }
  if (tags.some((t) => (t ?? "").length > 20)) {
    errors.tags = "Each tag must be 20 characters or less";
  }

  const validStatuses = statuses as readonly string[];
  if (!validStatuses.includes(draft.status)) {
    errors.status = "Invalid status";
  }

  const validPriorities = priorities as readonly string[];
  if (!validPriorities.includes(draft.priority)) {
    errors.priority = "Invalid priority";
  }

  const validRisks = riskLevels as readonly string[];
  if (!validRisks.includes(draft.riskLevel)) {
    errors.riskLevel = "Invalid risk level";
  }

  return errors;
}

export function normalizeTaskDraft(draft: Task): Task {
  const normalizedTags = (Array.isArray(draft.tags) ? draft.tags : [])
    .map((t) => (typeof t === "string" ? t.trim() : ""))
    .filter((t) => t.length > 0);

  return {
    ...draft,
    title: (draft.title ?? "").trim(),
    description: (draft.description ?? "").trim(),
    tags: normalizedTags,
    progress: typeof draft.progress === "number" ? draft.progress : 0,
    estimateHours: typeof draft.estimateHours === "number" ? draft.estimateHours : 0,
  };
}

export function validateWorkspacePayload(input: unknown): input is WorkspacePayload {
  if (typeof input !== "object" || input === null) return false;
  const payload = input as Record<string, unknown>;

  if (payload.version !== 1) return false;
  if (!Array.isArray(payload.tasks)) return false;
  if (!Array.isArray(payload.logs)) return false;
  if (typeof payload.theme !== "string") return false;
  if (!["light", "dark"].includes(payload.theme)) return false;

  for (const t of payload.tasks) {
    if (!isValidTask(t)) return false;
  }

  for (const l of payload.logs) {
    if (!isValidLog(l)) return false;
  }

  return true;
}

function isValidTask(t: unknown): boolean {
  if (typeof t !== "object" || t === null) return false;
  const task = t as Record<string, unknown>;

  if (typeof task.id !== "string") return false;
  if (typeof task.title !== "string") return false;
  if (typeof task.description !== "string") return false;
  if (typeof task.status !== "string" || !statuses.includes(task.status as any)) return false;
  if (typeof task.priority !== "string" || !priorities.includes(task.priority as any)) return false;
  if (typeof task.assigneeId !== "string" || !members.some((m) => m.id === task.assigneeId)) return false;
  if (!Array.isArray(task.tags) || !task.tags.every((tag) => typeof tag === "string")) return false;
  if (typeof task.dueDate !== "string") return false;
  if (typeof task.estimateHours !== "number") return false;
  if (typeof task.progress !== "number") return false;
  if (typeof task.riskLevel !== "string" || !riskLevels.includes(task.riskLevel as any)) return false;
  if (typeof task.createdAt !== "string") return false;
  if (typeof task.updatedAt !== "string") return false;

  return true;
}

function isValidLog(l: unknown): boolean {
  if (typeof l !== "object" || l === null) return false;
  const log = l as Record<string, unknown>;

  if (typeof log.id !== "string") return false;
  if (typeof log.type !== "string") return false;
  if (typeof log.message !== "string") return false;
  if (typeof log.timestamp !== "string") return false;

  return true;
}
