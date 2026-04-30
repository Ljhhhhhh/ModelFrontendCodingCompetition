import { CURRENT_DATE, members, priorities, riskLevels, statuses } from "./data";
import type { Filters, HealthSceneData, SortKey, Task } from "./types";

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

export type ChartData = {
  statusData: Array<{ name: string; value: number }>;
  priorityData: Array<{ name: string; value: number }>;
  workloadData: Array<{ name: string; role: string; value: number }>;
};

const priorityWeight = {
  Low: 1,
  Medium: 2,
  High: 3,
  Urgent: 4
} as const;

const riskWeight = {
  Normal: 1,
  "At Risk": 2,
  Blocked: 3
} as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function toUtcDate(date: string): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

export function getFilteredTasks(tasks: Task[], filters: Filters): Task[] {
  const query = filters.query.trim().toLowerCase();

  return tasks.filter((task) => {
    const matchesQuery =
      !query ||
      task.title.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query);

    return (
      matchesQuery &&
      (filters.status === "all" || task.status === filters.status) &&
      (filters.priority === "all" || task.priority === filters.priority) &&
      (filters.assigneeId === "all" || task.assigneeId === filters.assigneeId) &&
      (filters.riskLevel === "all" || task.riskLevel === filters.riskLevel) &&
      (filters.tag === "all" || task.tags.includes(filters.tag))
    );
  });
}

export function getSortedTasks(tasks: Task[], sortKey: SortKey): Task[] {
  const sorted = [...tasks];
  sorted.sort((a, b) => {
    switch (sortKey) {
      case "dueDateAsc":
        return a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title);
      case "priorityDesc":
        return priorityWeight[b.priority] - priorityWeight[a.priority] || a.dueDate.localeCompare(b.dueDate);
      case "progressDesc":
        return b.progress - a.progress || a.dueDate.localeCompare(b.dueDate);
      case "riskDesc":
        return riskWeight[b.riskLevel] - riskWeight[a.riskLevel] || a.dueDate.localeCompare(b.dueDate);
      case "createdDesc":
        return Date.parse(b.createdAt) - Date.parse(a.createdAt);
      default:
        return 0;
    }
  });
  return sorted;
}

export function getDashboardStats(tasks: Task[]): DashboardStats {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((task) => task.status === "Done").length;
  const inProgressTasks = tasks.filter((task) => task.status === "In Progress").length;
  const urgentTasks = tasks.filter((task) => task.priority === "Urgent").length;
  const riskTasks = tasks.filter((task) => task.riskLevel === "At Risk" || task.riskLevel === "Blocked").length;
  const averageProgress = totalTasks
    ? Math.round(tasks.reduce((sum, task) => sum + task.progress, 0) / totalTasks)
    : 0;

  const start = toUtcDate(CURRENT_DATE);
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 7);
  const dueSoonTasks = tasks.filter((task) => {
    const due = toUtcDate(task.dueDate);
    return task.status !== "Done" && due >= start && due <= end;
  }).length;

  const healthScore = clamp(Math.round(averageProgress - riskTasks * 8 + doneTasks * 3), 0, 100);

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

export function getChartData(tasks: Task[]): ChartData {
  return {
    statusData: statuses.map((status) => ({
      name: status,
      value: tasks.filter((task) => task.status === status).length
    })),
    priorityData: priorities.map((priority) => ({
      name: priority,
      value: tasks.filter((task) => task.priority === priority).length
    })),
    workloadData: members.map((member) => ({
      name: member.name,
      role: member.role,
      value: tasks.filter((task) => task.assigneeId === member.id).length
    }))
  };
}

export function getAllTags(tasks: Task[]): string[] {
  return Array.from(new Set(tasks.flatMap((task) => task.tags))).sort((a, b) => a.localeCompare(b));
}

export function getHealthSceneData(tasks: Task[]): HealthSceneData {
  const stats = getDashboardStats(tasks);
  return {
    healthScore: stats.healthScore,
    riskTasks: stats.riskTasks,
    doneTasks: stats.doneTasks,
    totalTasks: stats.totalTasks,
    urgentTasks: stats.urgentTasks,
    averageProgress: stats.averageProgress,
    coreScale: Number((0.8 + stats.healthScore / 100).toFixed(2)),
    motionIntensity: Number((0.2 + stats.riskTasks * 0.15 + stats.urgentTasks * 0.08).toFixed(2)),
    nodeCount: Math.min(Math.max(stats.totalTasks, 3), 24)
  };
}

export { priorityWeight, riskWeight, riskLevels };
