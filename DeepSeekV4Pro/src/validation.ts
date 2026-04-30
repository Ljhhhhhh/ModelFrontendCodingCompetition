import type {
  WorkspacePayload,
  Task,
  TaskFormField,
  Member,
  TaskStatus,
  Priority,
  RiskLevel,
} from "./types";

const VALID_STATUSES: TaskStatus[] = [
  "Backlog",
  "Todo",
  "In Progress",
  "Review",
  "Done",
];
const VALID_PRIORITIES: Priority[] = ["Low", "Medium", "High", "Urgent"];
const VALID_RISK_LEVELS: RiskLevel[] = ["Normal", "At Risk", "Blocked"];

function isValidDateString(s: string): boolean {
  if (typeof s !== "string") return false;
  const d = new Date(s);
  if (isNaN(d.getTime())) return false;
  return /^\d{4}-\d{2}-\d{2}$/.test(s);
}

function isValidTask(task: unknown, memberIds: Set<string>): task is Task {
  if (!task || typeof task !== "object") return false;
  const t = task as Record<string, unknown>;
  if (typeof t.id !== "string" || !t.id) return false;
  if (typeof t.title !== "string") return false;
  if (typeof t.description !== "string") return false;
  if (!VALID_STATUSES.includes(t.status as TaskStatus)) return false;
  if (!VALID_PRIORITIES.includes(t.priority as Priority)) return false;
  if (typeof t.assigneeId !== "string" || !memberIds.has(t.assigneeId))
    return false;
  if (!Array.isArray(t.tags)) return false;
  if (typeof t.dueDate !== "string" || !isValidDateString(t.dueDate))
    return false;
  if (typeof t.estimateHours !== "number") return false;
  if (typeof t.progress !== "number") return false;
  if (!VALID_RISK_LEVELS.includes(t.riskLevel as RiskLevel)) return false;
  if (typeof t.createdAt !== "string") return false;
  if (typeof t.updatedAt !== "string") return false;
  return true;
}

export function validateWorkspacePayload(
  input: unknown,
  memberIds: Set<string>
): WorkspacePayload | null {
  if (!input || typeof input !== "object") return null;
  const d = input as Record<string, unknown>;
  if (d.version !== 1) return null;
  if (!Array.isArray(d.tasks)) return null;
  if (!Array.isArray(d.logs)) return null;
  if (d.theme !== "light" && d.theme !== "dark") return null;

  for (const t of d.tasks) {
    if (!isValidTask(t, memberIds)) return null;
  }

  for (const l of d.logs) {
    if (!l || typeof l !== "object") return null;
    const log = l as Record<string, unknown>;
    if (typeof log.id !== "string" || !log.id) return null;
    if (typeof log.type !== "string") return null;
    if (typeof log.message !== "string") return null;
    if (typeof log.timestamp !== "string") return null;
  }

  return d as unknown as WorkspacePayload;
}

export function normalizeTaskDraft(draft: Task): Task {
  return {
    ...draft,
    title: draft.title.trim(),
    description: draft.description.trim(),
    tags:
      typeof draft.tags === "string"
        ? (draft.tags as string)
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
            .slice(0, 6)
        : draft.tags.map((t) => (typeof t === "string" ? t.trim() : String(t))).filter(Boolean).slice(0, 6),
    estimateHours: Number(draft.estimateHours) || 0,
    progress: Number(draft.progress) || 0,
  };
}

export function validateTaskDraft(
  draft: Task,
  members: Member[]
): Partial<Record<TaskFormField, string>> {
  const errors: Partial<Record<TaskFormField, string>> = {};
  const memberIds = new Set(members.map((m) => m.id));

  if (!draft.title || draft.title.trim() === "") {
    errors.title = "Title is required";
  } else if (draft.title.trim().length > 80) {
    errors.title = "Title must be 80 characters or fewer";
  }

  if (draft.description && draft.description.length > 500) {
    errors.description = "Description must be 500 characters or fewer";
  }

  const progress = Number(draft.progress);
  if (isNaN(progress) || progress < 0 || progress > 100) {
    errors.progress = "Progress must be between 0 and 100";
  }

  const estimateHours = Number(draft.estimateHours);
  if (isNaN(estimateHours) || estimateHours < 0 || estimateHours > 200) {
    errors.estimateHours = "Estimate hours must be between 0 and 200";
  }

  if (!memberIds.has(draft.assigneeId)) {
    errors.assigneeId = "Assignee must be a valid member";
  }

  if (!isValidDateString(draft.dueDate)) {
    errors.dueDate = "Due date must be a valid date (YYYY-MM-DD)";
  }

  const tags = Array.isArray(draft.tags) ? draft.tags : [];
  if (tags.length > 6) {
    errors.tags = "Maximum 6 tags allowed";
  }
  for (const tag of tags) {
    if (typeof tag === "string" && tag.length > 20) {
      errors.tags = "Each tag must be 20 characters or fewer";
      break;
    }
  }

  return errors;
}
