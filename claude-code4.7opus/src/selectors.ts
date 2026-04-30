import { CURRENT_DATE } from "./data";
import type {
  Filters,
  HealthSceneData,
  Member,
  Priority,
  RiskLevel,
  SortKey,
  Task,
  TaskStatus
} from "./types";

const PRIORITY_ORDER: Record<Priority, number> = {
  Urgent: 4,
  High: 3,
  Medium: 2,
  Low: 1
};

const RISK_ORDER: Record<RiskLevel, number> = {
  Blocked: 3,
  "At Risk": 2,
  Normal: 1
};

export function getFilteredTasks(tasks: Task[], filters: Filters): Task[] {
  const q = filters.query.trim().toLowerCase();
  return tasks.filter((task) => {
    if (q.length > 0) {
      const haystack = `${task.title} ${task.description}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (filters.status !== "all" && task.status !== filters.status) return false;
    if (filters.priority !== "all" && task.priority !== filters.priority) return false;
    if (
      filters.assigneeId !== "all" &&
      task.assigneeId !== filters.assigneeId
    )
      return false;
    if (filters.riskLevel !== "all" && task.riskLevel !== filters.riskLevel)
      return false;
    if (filters.tag !== "all" && !task.tags.includes(filters.tag)) return false;
    return true;
  });
}

export function getSortedTasks(tasks: Task[], sortKey: SortKey): Task[] {
  const arr = [...tasks];
  switch (sortKey) {
    case "dueDateAsc":
      arr.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
      break;
    case "priorityDesc":
      arr.sort(
        (a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority]
      );
      break;
    case "progressDesc":
      arr.sort((a, b) => b.progress - a.progress);
      break;
    case "riskDesc":
      arr.sort((a, b) => RISK_ORDER[b.riskLevel] - RISK_ORDER[a.riskLevel]);
      break;
    case "createdDesc":
      arr.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
  }
  return arr;
}

export type DashboardStats = {
  totalTasks: number;
  doneTasks: number;
  inProgressTasks: number;
  urgentTasks: number;
  riskTasks: number;
  averageProgress: number;
  dueSoonTasks: number;
  healthScore: number;
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function addDaysISO(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function getDashboardStats(tasks: Task[]): DashboardStats {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === "Done").length;
  const inProgressTasks = tasks.filter((t) => t.status === "In Progress").length;
  const urgentTasks = tasks.filter((t) => t.priority === "Urgent").length;
  const riskTasks = tasks.filter(
    (t) => t.riskLevel === "At Risk" || t.riskLevel === "Blocked"
  ).length;

  const averageProgress =
    totalTasks === 0
      ? 0
      : Math.round(
          tasks.reduce((sum, task) => sum + task.progress, 0) / totalTasks
        );

  const start = CURRENT_DATE;
  const end = addDaysISO(CURRENT_DATE, 7);
  const dueSoonTasks = tasks.filter(
    (t) => t.status !== "Done" && t.dueDate >= start && t.dueDate <= end
  ).length;

  const rawHealth = Math.round(averageProgress - riskTasks * 8 + doneTasks * 3);
  const healthScore = clamp(rawHealth, 0, 100);

  return {
    totalTasks,
    doneTasks,
    inProgressTasks,
    urgentTasks,
    riskTasks,
    averageProgress,
    dueSoonTasks,
    healthScore
  };
}

export type ChartDatum = { name: string; value: number };

export type ChartData = {
  byStatus: ChartDatum[];
  byPriority: ChartDatum[];
  byMember: ChartDatum[];
};

const STATUS_LIST: TaskStatus[] = [
  "Backlog",
  "Todo",
  "In Progress",
  "Review",
  "Done"
];
const PRIORITY_LIST: Priority[] = ["Low", "Medium", "High", "Urgent"];

export function getChartData(tasks: Task[], members: Member[]): ChartData {
  const byStatus: ChartDatum[] = STATUS_LIST.map((status) => ({
    name: status,
    value: tasks.filter((t) => t.status === status).length
  }));

  const byPriority: ChartDatum[] = PRIORITY_LIST.map((priority) => ({
    name: priority,
    value: tasks.filter((t) => t.priority === priority).length
  }));

  const byMember: ChartDatum[] = members.map((m) => ({
    name: m.name,
    value: tasks.filter((t) => t.assigneeId === m.id).length
  }));

  return { byStatus, byPriority, byMember };
}

export function getHealthSceneData(
  stats: DashboardStats
): HealthSceneData {
  const coreScale = 0.8 + stats.healthScore / 100;
  const motionIntensity =
    0.2 + stats.riskTasks * 0.15 + stats.urgentTasks * 0.08;
  const nodeCount = Math.min(Math.max(stats.totalTasks, 3), 24);

  return {
    healthScore: stats.healthScore,
    riskTasks: stats.riskTasks,
    doneTasks: stats.doneTasks,
    totalTasks: stats.totalTasks,
    urgentTasks: stats.urgentTasks,
    averageProgress: stats.averageProgress,
    coreScale,
    motionIntensity,
    nodeCount
  };
}
