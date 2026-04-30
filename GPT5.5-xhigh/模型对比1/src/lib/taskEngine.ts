import {
  PRIORITIES,
  RISK_LEVELS,
  SORT_KEYS,
  TASK_STATUSES,
  type ActivityLog,
  type ActivityType,
  type ChartData,
  type CommandCenterData,
  type DashboardStats,
  type Filters,
  type Member,
  type OperationResult,
  type Priority,
  type RiskLevel,
  type SortOption,
  type StorageLike,
  type Task,
  type TaskStatus,
  type VisualizationData
} from "../types";
import { PRIORITY_META, RISK_META, SHORT_DATE, STATUS_META, STORAGE_KEY } from "./constants";

const DAY_MS = 24 * 60 * 60 * 1000;

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function uniqueStrings(values: string[]): string[] {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createActivityLog(
  type: ActivityType,
  description: string,
  timestamp: string,
  taskTitle?: string
): ActivityLog {
  return {
    id: createId("log"),
    type,
    description,
    timestamp,
    taskTitle
  };
}

export function createTask(
  tasks: Task[],
  members: Member[],
  now: string,
  partial: Partial<Task> = {}
): { task: Task; tasks: Task[] } {
  const title = partial.title?.trim() || "Untitled AI task";
  const assigneeId =
    partial.assigneeId && members.some((member) => member.id === partial.assigneeId)
      ? partial.assigneeId
      : members[0]?.id || "unassigned";
  const task: Task = {
    id: partial.id || createId("task"),
    title,
    description: partial.description?.trim() || "Describe the expected AI-assisted outcome.",
    status: isTaskStatus(partial.status) ? partial.status : "Todo",
    priority: isPriority(partial.priority) ? partial.priority : "Medium",
    assigneeId,
    tags: uniqueStrings(partial.tags || ["ai", "planning"]),
    dueDate: validDateOnly(partial.dueDate) || addDays(now, 7),
    estimateHours: Math.max(0, partial.estimateHours ?? 4),
    progress: clamp(partial.progress ?? 0, 0, 100),
    riskLevel: isRiskLevel(partial.riskLevel) ? partial.riskLevel : "Normal",
    createdAt: partial.createdAt || now,
    updatedAt: now
  };

  return { task, tasks: [...tasks, task] };
}

export function updateTask(
  tasks: Task[],
  taskId: string,
  patch: Partial<Task>,
  now: string
): OperationResult<{ tasks: Task[]; task: Task }> {
  const index = tasks.findIndex((task) => task.id === taskId);
  if (index === -1) {
    return { ok: false, error: "任务不存在，无法更新。", tasks };
  }

  if (typeof patch.title === "string" && patch.title.trim().length === 0) {
    return { ok: false, error: "标题不能为空。", tasks };
  }

  const current = tasks[index];
  const updated: Task = {
    ...current,
    ...patch,
    title: typeof patch.title === "string" ? patch.title.trim() : current.title,
    description:
      typeof patch.description === "string" ? patch.description : current.description,
    status: isTaskStatus(patch.status) ? patch.status : current.status,
    priority: isPriority(patch.priority) ? patch.priority : current.priority,
    riskLevel: isRiskLevel(patch.riskLevel) ? patch.riskLevel : current.riskLevel,
    tags: Array.isArray(patch.tags) ? uniqueStrings(patch.tags) : current.tags,
    estimateHours:
      typeof patch.estimateHours === "number"
        ? Math.max(0, patch.estimateHours)
        : current.estimateHours,
    progress:
      typeof patch.progress === "number" ? clamp(patch.progress, 0, 100) : current.progress,
    dueDate: typeof patch.dueDate === "string" && validDateOnly(patch.dueDate)
      ? patch.dueDate
      : current.dueDate,
    updatedAt: now
  };

  const nextTasks = tasks.map((task) => (task.id === taskId ? updated : task));
  return { ok: true, tasks: nextTasks, task: updated };
}

export function deleteTask(tasks: Task[], taskId: string): OperationResult<{ tasks: Task[]; deletedTask: Task }> {
  const deletedTask = tasks.find((task) => task.id === taskId);
  if (!deletedTask) {
    return { ok: false, error: "任务不存在，无法删除。", tasks };
  }

  return {
    ok: true,
    tasks: tasks.filter((task) => task.id !== taskId),
    deletedTask
  };
}

export function filterTasks(tasks: Task[], filters: Filters): Task[] {
  const keyword = filters.keyword.trim().toLowerCase();

  return tasks.filter((task) => {
    const matchesKeyword =
      !keyword ||
      task.title.toLowerCase().includes(keyword) ||
      task.description.toLowerCase().includes(keyword);
    const matchesStatus = filters.statuses.length === 0 || filters.statuses.includes(task.status);
    const matchesPriority =
      filters.priorities.length === 0 || filters.priorities.includes(task.priority);
    const matchesAssignee =
      filters.assigneeIds.length === 0 || filters.assigneeIds.includes(task.assigneeId);
    const matchesTag =
      filters.tags.length === 0 || filters.tags.some((tag) => task.tags.includes(tag));
    const matchesRisk = filters.risks.length === 0 || filters.risks.includes(task.riskLevel);

    return (
      matchesKeyword &&
      matchesStatus &&
      matchesPriority &&
      matchesAssignee &&
      matchesTag &&
      matchesRisk
    );
  });
}

export function sortTasks(tasks: Task[], sort: SortOption): Task[] {
  const direction = sort.direction === "asc" ? 1 : -1;
  return [...tasks].sort((a, b) => {
    let result = 0;
    switch (sort.key) {
      case "priority":
        result = PRIORITY_META[a.priority].rank - PRIORITY_META[b.priority].rank;
        break;
      case "riskLevel":
        result = RISK_META[a.riskLevel].rank - RISK_META[b.riskLevel].rank;
        break;
      case "progress":
        result = a.progress - b.progress;
        break;
      case "createdAt":
        result = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        break;
      case "dueDate":
      default:
        result = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        break;
    }
    return result * direction || a.title.localeCompare(b.title);
  });
}

export function calculateStats(tasks: Task[], nowIso = new Date().toISOString()): DashboardStats {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((task) => task.status === "Done").length;
  const inProgressTasks = tasks.filter((task) => task.status === "In Progress").length;
  const highPriorityTasks = tasks.filter(
    (task) => task.priority === "High" || task.priority === "Urgent"
  ).length;
  const averageProgress = totalTasks
    ? Math.round(tasks.reduce((sum, task) => sum + clamp(task.progress, 0, 100), 0) / totalTasks)
    : 0;
  const now = new Date(nowIso);
  const dueSoonTasks = tasks.filter((task) => {
    if (task.status === "Done") return false;
    const diff = new Date(task.dueDate).getTime() - startOfDay(now).getTime();
    return diff >= 0 && diff <= 7 * DAY_MS;
  }).length;
  const overdueTasks = tasks.filter((task) => {
    if (task.status === "Done") return false;
    return new Date(task.dueDate).getTime() < startOfDay(now).getTime();
  }).length;
  const riskTasks = tasks.filter((task) => task.riskLevel !== "Normal").length;
  const blockedTasks = tasks.filter((task) => task.riskLevel === "Blocked").length;
  const doneRate = totalTasks ? (doneTasks / totalTasks) * 100 : 0;
  const riskPenalty = totalTasks ? ((riskTasks + blockedTasks * 1.2) / totalTasks) * 34 : 0;
  const urgencyPenalty = totalTasks ? ((dueSoonTasks + overdueTasks * 2) / totalTasks) * 10 : 0;
  const healthScore = Math.round(
    clamp(averageProgress * 0.45 + doneRate * 0.35 + 35 - riskPenalty - urgencyPenalty, 0, 100)
  );

  return {
    totalTasks,
    doneTasks,
    inProgressTasks,
    highPriorityTasks,
    averageProgress,
    dueSoonTasks,
    overdueTasks,
    riskTasks,
    blockedTasks,
    healthScore
  };
}

export function buildChartData(tasks: Task[], members: Member[], nowIso = new Date().toISOString()): ChartData {
  const statusDistribution = TASK_STATUSES.map((status) => ({
    name: status,
    value: tasks.filter((task) => task.status === status).length
  }));
  const priorityDistribution = PRIORITIES.map((priority) => ({
    name: priority,
    value: tasks.filter((task) => task.priority === priority).length
  }));
  const riskDistribution = RISK_LEVELS.map((risk) => ({
    name: risk,
    value: tasks.filter((task) => task.riskLevel === risk).length
  }));
  const memberLoad = members.map((member) => {
    const memberTasks = tasks.filter((task) => task.assigneeId === member.id);
    return {
      member: member.name,
      tasks: memberTasks.length,
      hours: memberTasks.reduce((sum, task) => sum + Math.max(0, task.estimateHours), 0),
      color: member.color
    };
  });

  return {
    statusDistribution,
    priorityDistribution,
    riskDistribution,
    memberLoad,
    progressTrend: buildProgressTrend(tasks),
    deadlineDistribution: buildDeadlineDistribution(tasks, nowIso)
  };
}

export function buildVisualizationData(tasks: Task[], nowIso = new Date().toISOString()): VisualizationData {
  const stats = calculateStats(tasks, nowIso);
  const maxStatusCount = Math.max(1, ...TASK_STATUSES.map((status) => tasks.filter((task) => task.status === status).length));
  const riskIntensity = tasks.length
    ? clamp((stats.riskTasks + stats.blockedTasks * 1.5) / tasks.length, 0, 1)
    : 0;
  const statusColumns = TASK_STATUSES.map((status) => {
    const count = tasks.filter((task) => task.status === status).length;
    return {
      status,
      count,
      height: tasks.length ? 0.35 + (count / maxStatusCount) * 2.2 : 0.35,
      color: STATUS_META[status].color
    };
  });
  const summary = tasks.length
    ? `Health ${stats.healthScore}, ${stats.riskTasks} risky tasks, ${stats.averageProgress}% average progress.`
    : "No filtered tasks; showing idle project core.";

  return {
    healthScore: stats.healthScore,
    coreScale: 0.72 + (stats.healthScore / 100) * 0.78,
    riskIntensity,
    rotationSpeed: 0.22 + riskIntensity * 0.95,
    nodeCount: tasks.length,
    particleCount: tasks.length ? clamp(tasks.length * 3, 9, 90) : 6,
    statusColumns,
    summary
  };
}

export function parseImportedData(raw: string): { ok: true; data: CommandCenterData } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as unknown;
    const validated = validateCommandCenterData(parsed);
    if (!validated.ok) {
      return { ok: false, error: `导入失败：${validated.error}` };
    }
    return { ok: true, data: validated.data };
  } catch {
    return { ok: false, error: "导入失败：JSON 格式错误。" };
  }
}

export function serializeData(data: CommandCenterData): string {
  return JSON.stringify(data, null, 2);
}

export function saveToStorage(storage: StorageLike, data: CommandCenterData): { ok: true } | { ok: false; error: string } {
  try {
    storage.setItem(STORAGE_KEY, serializeData(data));
    return { ok: true };
  } catch {
    return { ok: false, error: "保存失败：无法写入 localStorage。" };
  }
}

export function loadFromStorage(
  storage: StorageLike,
  fallback: CommandCenterData
): { data: CommandCenterData; restored: boolean; error?: string } {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return { data: fallback, restored: false };
    const imported = parseImportedData(raw);
    if (!imported.ok) {
      return { data: fallback, restored: false, error: `恢复失败：${imported.error}` };
    }
    return { data: imported.data, restored: true };
  } catch {
    return { data: fallback, restored: false, error: "恢复失败：localStorage 不可用。" };
  }
}

export function collectTags(tasks: Task[]): string[] {
  return uniqueStrings(tasks.flatMap((task) => task.tags)).sort((a, b) => a.localeCompare(b));
}

export function groupTasksByStatus(tasks: Task[]): Record<TaskStatus, Task[]> {
  return TASK_STATUSES.reduce(
    (groups, status) => ({
      ...groups,
      [status]: tasks.filter((task) => task.status === status)
    }),
    {} as Record<TaskStatus, Task[]>
  );
}

function buildProgressTrend(tasks: Task[]) {
  if (tasks.length === 0) {
    return [];
  }

  const sorted = [...tasks].sort(
    (a, b) => new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
  );

  return sorted.slice(-8).map((task, index, source) => {
    const tasksUntilPoint = source.slice(0, index + 1);
    const averageProgress = Math.round(
      tasksUntilPoint.reduce((sum, item) => sum + item.progress, 0) / tasksUntilPoint.length
    );
    return {
      date: SHORT_DATE.format(new Date(task.updatedAt)),
      averageProgress,
      completed: tasksUntilPoint.filter((item) => item.status === "Done").length,
      active: tasksUntilPoint.filter((item) => item.status !== "Done").length
    };
  });
}

function buildDeadlineDistribution(tasks: Task[], nowIso: string) {
  const now = startOfDay(new Date(nowIso));
  const buckets = [
    { name: "Overdue", value: 0 },
    { name: "0-3 days", value: 0 },
    { name: "4-7 days", value: 0 },
    { name: "8+ days", value: 0 }
  ];
  tasks.forEach((task) => {
    if (task.status === "Done") return;
    const diff = new Date(task.dueDate).getTime() - now.getTime();
    if (diff < 0) buckets[0].value += 1;
    else if (diff <= 3 * DAY_MS) buckets[1].value += 1;
    else if (diff <= 7 * DAY_MS) buckets[2].value += 1;
    else buckets[3].value += 1;
  });
  return buckets;
}

function validateCommandCenterData(value: unknown): { ok: true; data: CommandCenterData } | { ok: false; error: string } {
  if (!isRecord(value)) return { ok: false, error: "顶层数据必须是对象。" };
  if (value.version !== 1) return { ok: false, error: "version 必须为 1。" };
  if (!isProject(value.project)) return { ok: false, error: "project 结构不匹配。" };
  if (!Array.isArray(value.members) || value.members.length === 0 || !value.members.every(isMember)) {
    return { ok: false, error: "members 结构不匹配。" };
  }
  if (!Array.isArray(value.tasks) || !value.tasks.every((task) => isTask(task, value.members as Member[]))) {
    return { ok: false, error: "tasks 结构不匹配。" };
  }
  if (!Array.isArray(value.logs) || !value.logs.every(isActivityLog)) {
    return { ok: false, error: "logs 结构不匹配。" };
  }

  return { ok: true, data: value as unknown as CommandCenterData };
}

function isProject(value: unknown): boolean {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.mission === "string" &&
    typeof value.owner === "string" &&
    typeof value.horizon === "string" &&
    typeof value.updatedAt === "string"
  );
}

function isMember(value: unknown): value is Member {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.role === "string" &&
    typeof value.color === "string"
  );
}

function isTask(value: unknown, members: Member[]): value is Task {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    value.title.trim().length > 0 &&
    typeof value.description === "string" &&
    isTaskStatus(value.status) &&
    isPriority(value.priority) &&
    typeof value.assigneeId === "string" &&
    members.some((member) => member.id === value.assigneeId) &&
    Array.isArray(value.tags) &&
    value.tags.every((tag) => typeof tag === "string") &&
    typeof value.dueDate === "string" &&
    Boolean(validDateOnly(value.dueDate)) &&
    typeof value.estimateHours === "number" &&
    value.estimateHours >= 0 &&
    typeof value.progress === "number" &&
    value.progress >= 0 &&
    value.progress <= 100 &&
    isRiskLevel(value.riskLevel) &&
    typeof value.createdAt === "string" &&
    !Number.isNaN(new Date(value.createdAt).getTime()) &&
    typeof value.updatedAt === "string" &&
    !Number.isNaN(new Date(value.updatedAt).getTime())
  );
}

function isActivityLog(value: unknown): value is ActivityLog {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.type === "string" &&
    typeof value.description === "string" &&
    typeof value.timestamp === "string" &&
    (typeof value.taskTitle === "undefined" || typeof value.taskTitle === "string")
  );
}

function isTaskStatus(value: unknown): value is TaskStatus {
  return typeof value === "string" && (TASK_STATUSES as readonly string[]).includes(value);
}

function isPriority(value: unknown): value is Priority {
  return typeof value === "string" && (PRIORITIES as readonly string[]).includes(value);
}

function isRiskLevel(value: unknown): value is RiskLevel {
  return typeof value === "string" && (RISK_LEVELS as readonly string[]).includes(value);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function addDays(now: string, days: number): string {
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function validDateOnly(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  return Number.isNaN(new Date(value).getTime()) ? null : value;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export const sortKeyLabels: Record<(typeof SORT_KEYS)[number], string> = {
  dueDate: "Due date",
  priority: "Priority",
  progress: "Progress",
  createdAt: "Created",
  riskLevel: "Risk"
};
