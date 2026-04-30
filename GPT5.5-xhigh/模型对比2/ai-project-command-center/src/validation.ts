import { copy } from "./i18n";
import { members, priorities, riskLevels, statuses } from "./data";
import type {
  ActivityLog,
  ActivityLogType,
  Member,
  Task,
  TaskFormField,
  WorkspacePayload
} from "./types";

const logTypes: ActivityLogType[] = ["create", "update", "status", "delete", "save", "import", "reset", "error"];

type ValidationResult =
  | { ok: true; value: WorkspacePayload }
  | { ok: false; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidDateOnly(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isValidTimestamp(value: string): boolean {
  const time = Date.parse(value);
  return Number.isFinite(time);
}

export function normalizeTagsInput(input: unknown): string[] {
  const rawTags = Array.isArray(input)
    ? input
    : typeof input === "string"
      ? input.split(",")
      : [];

  return rawTags
    .filter((tag): tag is string => typeof tag === "string")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

export function normalizeTaskDraft(draft: Task): Task {
  return {
    ...draft,
    title: draft.title.trim(),
    description: draft.description.trim(),
    dueDate: draft.dueDate.trim(),
    tags: normalizeTagsInput(draft.tags),
    estimateHours: Number(draft.estimateHours),
    progress: Number(draft.progress)
  };
}

export function validateTaskDraft(
  draft: Task,
  validMembers: Member[]
): Partial<Record<TaskFormField, string>> {
  const errors: Partial<Record<TaskFormField, string>> = {};
  const title = typeof draft.title === "string" ? draft.title.trim() : "";
  const description = typeof draft.description === "string" ? draft.description : "";
  const tags = normalizeTagsInput(draft.tags);

  if (!title) {
    errors.title = copy.validation.titleRequired;
  } else if (title.length > 80) {
    errors.title = copy.validation.titleTooLong;
  }

  if (description.length > 500) {
    errors.description = copy.validation.descriptionTooLong;
  }

  if (!Number.isFinite(draft.progress) || draft.progress < 0 || draft.progress > 100) {
    errors.progress = copy.validation.progressRange;
  }

  if (!Number.isFinite(draft.estimateHours) || draft.estimateHours < 0 || draft.estimateHours > 200) {
    errors.estimateHours = copy.validation.estimateRange;
  }

  if (!validMembers.some((member) => member.id === draft.assigneeId)) {
    errors.assigneeId = copy.validation.assigneeInvalid;
  }

  if (!isValidDateOnly(draft.dueDate)) {
    errors.dueDate = copy.validation.dueDateInvalid;
  }

  if (tags.length > 6) {
    errors.tags = copy.validation.tagsTooMany;
  } else if (tags.some((tag) => tag.length > 20)) {
    errors.tags = copy.validation.tagTooLong;
  }

  if (!statuses.includes(draft.status)) {
    errors.status = "Choose a valid status.";
  }

  if (!priorities.includes(draft.priority)) {
    errors.priority = "Choose a valid priority.";
  }

  if (!riskLevels.includes(draft.riskLevel)) {
    errors.riskLevel = "Choose a valid risk level.";
  }

  return errors;
}

function validateTask(input: unknown): Task | null {
  if (!isRecord(input)) {
    return null;
  }

  const task = input as Record<keyof Task, unknown>;
  const requiredStrings: Array<keyof Task> = [
    "id",
    "title",
    "description",
    "status",
    "priority",
    "assigneeId",
    "dueDate",
    "riskLevel",
    "createdAt",
    "updatedAt"
  ];

  if (requiredStrings.some((key) => typeof task[key] !== "string")) {
    return null;
  }

  if (!Array.isArray(task.tags) || !task.tags.every((tag) => typeof tag === "string")) {
    return null;
  }

  if (typeof task.estimateHours !== "number" || typeof task.progress !== "number") {
    return null;
  }

  if (!isValidTimestamp(task.createdAt as string) || !isValidTimestamp(task.updatedAt as string)) {
    return null;
  }

  const typedTask: Task = {
    id: task.id as string,
    title: task.title as string,
    description: task.description as string,
    status: task.status as Task["status"],
    priority: task.priority as Task["priority"],
    assigneeId: task.assigneeId as string,
    tags: [...(task.tags as string[])],
    dueDate: task.dueDate as string,
    estimateHours: task.estimateHours as number,
    progress: task.progress as number,
    riskLevel: task.riskLevel as Task["riskLevel"],
    createdAt: task.createdAt as string,
    updatedAt: task.updatedAt as string
  };

  const errors = validateTaskDraft(typedTask, members);
  return Object.keys(errors).length === 0 ? normalizeTaskDraft(typedTask) : null;
}

function validateLog(input: unknown): ActivityLog | null {
  if (!isRecord(input)) {
    return null;
  }

  if (
    typeof input.id !== "string" ||
    typeof input.type !== "string" ||
    !logTypes.includes(input.type as ActivityLogType) ||
    typeof input.message !== "string" ||
    typeof input.timestamp !== "string" ||
    !isValidTimestamp(input.timestamp)
  ) {
    return null;
  }

  if (input.taskTitle !== undefined && typeof input.taskTitle !== "string") {
    return null;
  }

  return {
    id: input.id,
    type: input.type as ActivityLogType,
    message: input.message,
    taskTitle: input.taskTitle,
    timestamp: input.timestamp
  };
}

export function validateWorkspacePayload(input: unknown): ValidationResult {
  if (!isRecord(input)) {
    return { ok: false, error: "Workspace must be an object." };
  }

  if (input.version !== 1) {
    return { ok: false, error: "Unsupported workspace version." };
  }

  if (input.theme !== "light" && input.theme !== "dark") {
    return { ok: false, error: "Invalid workspace theme." };
  }

  if (!Array.isArray(input.tasks)) {
    return { ok: false, error: "Workspace tasks must be an array." };
  }

  if (!Array.isArray(input.logs)) {
    return { ok: false, error: "Workspace logs must be an array." };
  }

  const tasks = input.tasks.map(validateTask);
  if (tasks.some((task) => task === null)) {
    return { ok: false, error: "Workspace contains invalid tasks." };
  }

  const ids = new Set<string>();
  for (const task of tasks) {
    if (!task || ids.has(task.id)) {
      return { ok: false, error: "Workspace task ids must be unique." };
    }
    ids.add(task.id);
  }

  const logs = input.logs.map(validateLog);
  if (logs.some((log) => log === null)) {
    return { ok: false, error: "Workspace contains invalid activity logs." };
  }

  return {
    ok: true,
    value: {
      version: 1,
      tasks: tasks as Task[],
      logs: logs as ActivityLog[],
      theme: input.theme
    }
  };
}

export function assertWorkspacePayload(input: unknown): WorkspacePayload {
  const result = validateWorkspacePayload(input);
  if (!result.ok) {
    throw new Error(result.error);
  }
  return result.value;
}
