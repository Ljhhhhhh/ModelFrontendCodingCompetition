export type TaskStatus = "Backlog" | "Todo" | "In Progress" | "Review" | "Done";
export type Priority = "Low" | "Medium" | "High" | "Urgent";
export type RiskLevel = "Normal" | "At Risk" | "Blocked";
export type ThemeMode = "dark" | "light";
export type AsyncStatus = "idle" | "loading" | "success" | "error";

export type Member = {
  id: string;
  name: string;
  role: string;
};

export type Task = {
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
};

export type ActivityLogType =
  | "create"
  | "update"
  | "status"
  | "delete"
  | "save"
  | "import"
  | "reset"
  | "error";

export type ActivityLog = {
  id: string;
  type: ActivityLogType;
  message: string;
  taskTitle?: string;
  timestamp: string;
};

export type Filters = {
  query: string;
  status: TaskStatus | "all";
  priority: Priority | "all";
  assigneeId: string | "all";
  riskLevel: RiskLevel | "all";
  tag: string | "all";
};

export type SortKey =
  | "dueDateAsc"
  | "priorityDesc"
  | "progressDesc"
  | "riskDesc"
  | "createdDesc";

export type WorkspacePayload = {
  version: 1;
  tasks: Task[];
  logs: ActivityLog[];
  theme: ThemeMode;
};

export type TaskFormField =
  | "title"
  | "description"
  | "status"
  | "priority"
  | "assigneeId"
  | "tags"
  | "dueDate"
  | "estimateHours"
  | "progress"
  | "riskLevel";

export type FormState = {
  draftTask: Task | null;
  originalTaskId: string | null;
  isDirty: boolean;
  touchedFields: Partial<Record<TaskFormField, boolean>>;
  fieldErrors: Partial<Record<TaskFormField, string>>;
  isSubmitting: boolean;
};

export type HealthSceneData = {
  healthScore: number;
  riskTasks: number;
  doneTasks: number;
  totalTasks: number;
  urgentTasks: number;
  averageProgress: number;
  coreScale: number;
  motionIntensity: number;
  nodeCount: number;
};

export type AppState = {
  tasks: Task[];
  logs: ActivityLog[];
  members: Member[];
  filters: Filters;
  sortKey: SortKey;
  selectedTaskId: string | null;
  theme: ThemeMode;
  form: FormState;
  loadStatus: AsyncStatus;
  saveStatus: AsyncStatus;
  importStatus: AsyncStatus;
  errorMessage: string | null;
  toast: {
    type: "success" | "error" | "info";
    message: string;
  } | null;
  confirmDialog: {
    type: "delete" | "reset" | "discardChanges" | "import";
    title: string;
    message: string;
    targetId?: string;
  } | null;
};

export type Action =
  | { type: "loadStart" }
  | { type: "loadSuccess"; payload: WorkspacePayload }
  | { type: "loadError"; payload: string }
  | { type: "saveStart" }
  | { type: "saveSuccess"; payload: { savedAt: string } }
  | { type: "saveError"; payload: string }
  | { type: "importStart" }
  | { type: "importSuccess"; payload: WorkspacePayload }
  | { type: "importError"; payload: string }
  | { type: "setTheme"; payload: ThemeMode }
  | { type: "setFilters"; payload: Partial<Filters> }
  | { type: "clearFilters" }
  | { type: "setSortKey"; payload: SortKey }
  | { type: "createTask" }
  | { type: "deleteTask"; payload: { id: string } }
  | { type: "selectTask"; payload: { id: string } }
  | { type: "deselectTask" }
  | { type: "editDraftField"; payload: { field: TaskFormField; value: unknown } }
  | { type: "touchDraftField"; payload: { field: TaskFormField } }
  | { type: "validateDraft" }
  | { type: "submitDraftStart" }
  | { type: "submitDraftSuccess"; payload: Task }
  | { type: "submitDraftError"; payload: string }
  | { type: "cancelDraft" }
  | { type: "resetDraft" }
  | { type: "dismissToast" }
  | { type: "showConfirmDialog"; payload: AppState["confirmDialog"] }
  | { type: "dismissConfirmDialog" }
  | { type: "confirmAction" };

export const TASK_STATUSES: TaskStatus[] = ["Backlog", "Todo", "In Progress", "Review", "Done"];
export const PRIORITIES: Priority[] = ["Low", "Medium", "High", "Urgent"];
export const RISK_LEVELS: RiskLevel[] = ["Normal", "At Risk", "Blocked"];

export const DEFAULT_FILTERS: Filters = {
  query: "",
  status: "all",
  priority: "all",
  assigneeId: "all",
  riskLevel: "all",
  tag: "all"
};

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: "dueDateAsc", label: "Due Date (Earliest)" },
  { key: "priorityDesc", label: "Priority (High to Low)" },
  { key: "progressDesc", label: "Progress (High to Low)" },
  { key: "riskDesc", label: "Risk (High to Low)" },
  { key: "createdDesc", label: "Created (Newest)" }
];

export const PRIORITY_ORDER: Record<Priority, number> = {
  "Low": 1,
  "Medium": 2,
  "High": 3,
  "Urgent": 4
};

export const RISK_ORDER: Record<RiskLevel, number> = {
  "Normal": 1,
  "At Risk": 2,
  "Blocked": 3
};