import type { Filters, Priority, RiskLevel, TaskStatus } from "../types";

export const STORAGE_KEY = "ai-project-command-center:v1";

export const STATUS_META: Record<TaskStatus, { label: string; color: string; tone: string }> = {
  Backlog: { label: "Backlog", color: "#94a3b8", tone: "Planned" },
  Todo: { label: "Todo", color: "#38bdf8", tone: "Queued" },
  "In Progress": { label: "In Progress", color: "#a78bfa", tone: "Moving" },
  Review: { label: "Review", color: "#fbbf24", tone: "Checking" },
  Done: { label: "Done", color: "#34d399", tone: "Complete" }
};

export const PRIORITY_META: Record<Priority, { label: string; rank: number; color: string }> = {
  Low: { label: "Low", rank: 1, color: "#8dd7a5" },
  Medium: { label: "Medium", rank: 2, color: "#60a5fa" },
  High: { label: "High", rank: 3, color: "#f59e0b" },
  Urgent: { label: "Urgent", rank: 4, color: "#fb7185" }
};

export const RISK_META: Record<RiskLevel, { label: string; rank: number; color: string }> = {
  Normal: { label: "Normal", rank: 1, color: "#34d399" },
  "At Risk": { label: "At Risk", rank: 2, color: "#fbbf24" },
  Blocked: { label: "Blocked", rank: 3, color: "#fb7185" }
};

export const EMPTY_FILTERS: Filters = {
  keyword: "",
  statuses: [],
  priorities: [],
  assigneeIds: [],
  tags: [],
  risks: []
};

export const DEFAULT_SORT = {
  key: "dueDate",
  direction: "asc"
} as const;

export const SHORT_DATE = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric"
});
