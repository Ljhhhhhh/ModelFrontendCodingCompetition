import { members as defaultMembers, statuses, priorities, riskLevels } from "./data";
import { t } from "./i18n";
import type {
  ActivityLog,
  Member,
  Task,
  TaskFormField,
  WorkspacePayload
} from "./types";

const STATUS_SET = new Set<string>(statuses);
const PRIORITY_SET = new Set<string>(priorities);
const RISK_SET = new Set<string>(riskLevels);
const LOG_TYPES = new Set([
  "create",
  "update",
  "status",
  "delete",
  "save",
  "import",
  "reset",
  "error"
]);

export function isIsoDate(value: unknown): value is string {
  if (typeof value !== "string") return false;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + "T00:00:00.000Z");
  if (Number.isNaN(d.getTime())) return false;
  return d.toISOString().slice(0, 10) === value;
}

function isIsoTimestamp(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const d = new Date(value);
  return !Number.isNaN(d.getTime());
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}

export function isTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") return false;
  const o = value as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.title === "string" &&
    typeof o.description === "string" &&
    typeof o.status === "string" &&
    STATUS_SET.has(o.status) &&
    typeof o.priority === "string" &&
    PRIORITY_SET.has(o.priority) &&
    typeof o.assigneeId === "string" &&
    isStringArray(o.tags) &&
    typeof o.dueDate === "string" &&
    isIsoDate(o.dueDate) &&
    typeof o.estimateHours === "number" &&
    Number.isFinite(o.estimateHours) &&
    typeof o.progress === "number" &&
    Number.isFinite(o.progress) &&
    typeof o.riskLevel === "string" &&
    RISK_SET.has(o.riskLevel) &&
    isIsoTimestamp(o.createdAt) &&
    isIsoTimestamp(o.updatedAt)
  );
}

function isActivityLog(value: unknown): value is ActivityLog {
  if (!value || typeof value !== "object") return false;
  const o = value as Record<string, unknown>;
  return (
    typeof o.id === "string" &&
    typeof o.type === "string" &&
    LOG_TYPES.has(o.type) &&
    typeof o.message === "string" &&
    (o.taskTitle === undefined || typeof o.taskTitle === "string") &&
    isIsoTimestamp(o.timestamp)
  );
}

export type WorkspaceValidation =
  | { ok: true; payload: WorkspacePayload }
  | { ok: false; error: string };

export function validateWorkspacePayload(
  raw: unknown,
  knownMembers: Member[] = defaultMembers
): WorkspaceValidation {
  if (!raw || typeof raw !== "object") {
    return { ok: false, error: "Workspace payload must be an object" };
  }
  const o = raw as Record<string, unknown>;
  if (o.version !== 1) {
    return { ok: false, error: "Unsupported workspace version" };
  }
  if (!Array.isArray(o.tasks)) {
    return { ok: false, error: "tasks field is missing or not an array" };
  }
  if (!Array.isArray(o.logs)) {
    return { ok: false, error: "logs field is missing or not an array" };
  }
  if (o.theme !== "light" && o.theme !== "dark") {
    return { ok: false, error: "theme must be 'light' or 'dark'" };
  }

  const memberIds = new Set(knownMembers.map((m) => m.id));
  const tasks: Task[] = [];
  for (const t of o.tasks) {
    if (!isTask(t)) {
      return { ok: false, error: "One or more tasks have an invalid shape" };
    }
    if (!memberIds.has(t.assigneeId)) {
      return {
        ok: false,
        error: `Task ${t.id} has unknown assignee ${t.assigneeId}`
      };
    }
    tasks.push(t);
  }

  const logs: ActivityLog[] = [];
  for (const l of o.logs) {
    if (!isActivityLog(l)) {
      return { ok: false, error: "One or more activity logs are invalid" };
    }
    logs.push(l);
  }

  return {
    ok: true,
    payload: {
      version: 1,
      tasks,
      logs,
      theme: o.theme
    }
  };
}

export function validateTaskDraft(
  draft: Task,
  members: Member[]
): Partial<Record<TaskFormField, string>> {
  const errors: Partial<Record<TaskFormField, string>> = {};

  const title = (draft.title ?? "").trim();
  if (title.length === 0) errors.title = t.errors.requiredTitle;
  else if (title.length > 80) errors.title = t.errors.titleTooLong;

  if (typeof draft.description === "string" && draft.description.length > 500) {
    errors.description = t.errors.descriptionTooLong;
  }

  if (
    typeof draft.progress !== "number" ||
    !Number.isFinite(draft.progress) ||
    draft.progress < 0 ||
    draft.progress > 100
  ) {
    errors.progress = t.errors.progressRange;
  }

  if (
    typeof draft.estimateHours !== "number" ||
    !Number.isFinite(draft.estimateHours) ||
    draft.estimateHours < 0 ||
    draft.estimateHours > 200
  ) {
    errors.estimateHours = t.errors.estimateRange;
  }

  const ids = new Set(members.map((m) => m.id));
  if (!ids.has(draft.assigneeId)) {
    errors.assigneeId = t.errors.invalidAssignee;
  }

  if (!isIsoDate(draft.dueDate)) {
    errors.dueDate = t.errors.invalidDate;
  }

  const tags = Array.isArray(draft.tags) ? draft.tags : [];
  if (tags.length > 6) {
    errors.tags = t.errors.tooManyTags;
  } else if (tags.some((tag) => typeof tag !== "string" || tag.length > 20)) {
    errors.tags = t.errors.tagTooLong;
  }

  return errors;
}

export function normalizeTaskDraft(draft: Task): Task {
  const tagsRaw = Array.isArray(draft.tags) ? draft.tags : [];
  const tags = tagsRaw
    .map((tag) => (typeof tag === "string" ? tag.trim() : ""))
    .filter((tag) => tag.length > 0);

  return {
    ...draft,
    title: typeof draft.title === "string" ? draft.title.trim() : "",
    description:
      typeof draft.description === "string" ? draft.description.trim() : "",
    tags,
    estimateHours:
      typeof draft.estimateHours === "number" && Number.isFinite(draft.estimateHours)
        ? draft.estimateHours
        : 0,
    progress:
      typeof draft.progress === "number" && Number.isFinite(draft.progress)
        ? draft.progress
        : 0
  };
}
