export const TASK_STATUSES = ["Backlog", "Todo", "In Progress", "Review", "Done"] as const;
export const PRIORITIES = ["Low", "Medium", "High", "Urgent"] as const;
export const RISK_LEVELS = ["Normal", "At Risk", "Blocked"] as const;
export const SORT_KEYS = ["dueDate", "priority", "progress", "createdAt", "riskLevel"] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];
export type Priority = (typeof PRIORITIES)[number];
export type RiskLevel = (typeof RISK_LEVELS)[number];
export type SortKey = (typeof SORT_KEYS)[number];
export type SortDirection = "asc" | "desc";

export interface Project {
  id: string;
  name: string;
  mission: string;
  owner: string;
  horizon: string;
  updatedAt: string;
}

export interface Member {
  id: string;
  name: string;
  role: string;
  color: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  assigneeId: string;
  tags: string[];
  dueDate: string;
  estimateHours: number;
  progress: number;
  riskLevel: RiskLevel;
  createdAt: string;
  updatedAt: string;
}

export type ActivityType =
  | "create"
  | "update"
  | "status"
  | "delete"
  | "import"
  | "reset"
  | "save"
  | "restore";

export interface ActivityLog {
  id: string;
  type: ActivityType;
  description: string;
  timestamp: string;
  taskTitle?: string;
}

export interface CommandCenterData {
  version: 1;
  project: Project;
  members: Member[];
  tasks: Task[];
  logs: ActivityLog[];
}

export interface Filters {
  keyword: string;
  statuses: TaskStatus[];
  priorities: Priority[];
  assigneeIds: string[];
  tags: string[];
  risks: RiskLevel[];
}

export interface SortOption {
  key: SortKey;
  direction: SortDirection;
}

export interface DashboardStats {
  totalTasks: number;
  doneTasks: number;
  inProgressTasks: number;
  highPriorityTasks: number;
  averageProgress: number;
  dueSoonTasks: number;
  overdueTasks: number;
  riskTasks: number;
  blockedTasks: number;
  healthScore: number;
}

export interface ChartDatum {
  name: string;
  value: number;
}

export interface MemberLoadDatum {
  member: string;
  tasks: number;
  hours: number;
  color: string;
}

export interface ProgressTrendDatum {
  date: string;
  averageProgress: number;
  completed: number;
  active: number;
}

export interface DeadlineDatum {
  name: string;
  value: number;
}

export interface ChartData {
  statusDistribution: ChartDatum[];
  priorityDistribution: ChartDatum[];
  riskDistribution: ChartDatum[];
  memberLoad: MemberLoadDatum[];
  progressTrend: ProgressTrendDatum[];
  deadlineDistribution: DeadlineDatum[];
}

export interface StatusColumnVisual {
  status: TaskStatus;
  count: number;
  height: number;
  color: string;
}

export interface VisualizationData {
  healthScore: number;
  coreScale: number;
  riskIntensity: number;
  rotationSpeed: number;
  nodeCount: number;
  particleCount: number;
  statusColumns: StatusColumnVisual[];
  summary: string;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export type OperationResult<T> =
  | ({ ok: true } & T)
  | { ok: false; error: string; tasks: Task[] };

export interface ToastMessage {
  id: string;
  tone: "success" | "error" | "info";
  title: string;
  message?: string;
}

export type ConfirmKind = "delete" | "reset" | "import";

export interface ConfirmState {
  kind: ConfirmKind;
  title: string;
  message: string;
  confirmLabel: string;
  payload?: unknown;
}
