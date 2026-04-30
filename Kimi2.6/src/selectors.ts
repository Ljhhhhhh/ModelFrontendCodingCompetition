import { Task, Filters, SortKey, Member, HealthSceneData } from "./types";
import { CURRENT_DATE } from "./data";

function clamp(num: number, min: number, max: number) {
  return Math.min(Math.max(num, min), max);
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function getFilteredTasks(tasks: Task[], filters: Filters): Task[] {
  const q = filters.query.trim().toLowerCase();
  return tasks.filter((t) => {
    if (q && !t.title.toLowerCase().includes(q) && !t.description.toLowerCase().includes(q)) {
      return false;
    }
    if (filters.status !== "all" && t.status !== filters.status) return false;
    if (filters.priority !== "all" && t.priority !== filters.priority) return false;
    if (filters.assigneeId !== "all" && t.assigneeId !== filters.assigneeId) return false;
    if (filters.riskLevel !== "all" && t.riskLevel !== filters.riskLevel) return false;
    if (filters.tag !== "all" && !t.tags.includes(filters.tag)) return false;
    return true;
  });
}

const priorityOrder: Record<string, number> = { Urgent: 4, High: 3, Medium: 2, Low: 1 };
const riskOrder: Record<string, number> = { Blocked: 3, "At Risk": 2, Normal: 1 };

export function getSortedTasks(tasks: Task[], sortKey: SortKey): Task[] {
  const list = [...tasks];
  switch (sortKey) {
    case "dueDateAsc":
      list.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
      break;
    case "priorityDesc":
      list.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
      break;
    case "progressDesc":
      list.sort((a, b) => b.progress - a.progress);
      break;
    case "riskDesc":
      list.sort((a, b) => riskOrder[b.riskLevel] - riskOrder[a.riskLevel]);
      break;
    case "createdDesc":
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
  }
  return list;
}

export function getDashboardStats(tasks: Task[]) {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === "Done").length;
  const inProgressTasks = tasks.filter((t) => t.status === "In Progress").length;
  const urgentTasks = tasks.filter((t) => t.priority === "Urgent").length;
  const riskTasks = tasks.filter((t) => t.riskLevel === "At Risk" || t.riskLevel === "Blocked").length;
  const averageProgress = totalTasks > 0 ? Math.round(tasks.reduce((s, t) => s + t.progress, 0) / totalTasks) : 0;

  const soonDeadline = addDays(CURRENT_DATE, 7);
  const dueSoonTasks = tasks.filter((t) => {
    if (t.status === "Done") return false;
    return t.dueDate >= CURRENT_DATE && t.dueDate <= soonDeadline;
  }).length;

  const healthScore = clamp(
    Math.round(averageProgress - riskTasks * 8 + doneTasks * 3),
    0,
    100
  );

  return {
    totalTasks,
    doneTasks,
    inProgressTasks,
    urgentTasks,
    riskTasks,
    averageProgress,
    dueSoonTasks,
    healthScore,
  };
}

export function getChartData(tasks: Task[], members: Member[]) {
  const statusCounts: Record<string, number> = {};
  const priorityCounts: Record<string, number> = {};
  const memberCounts: Record<string, number> = {};

  for (const t of tasks) {
    statusCounts[t.status] = (statusCounts[t.status] || 0) + 1;
    priorityCounts[t.priority] = (priorityCounts[t.priority] || 0) + 1;
    memberCounts[t.assigneeId] = (memberCounts[t.assigneeId] || 0) + 1;
  }

  const statusDistribution = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));
  const priorityDistribution = Object.entries(priorityCounts).map(([name, value]) => ({ name, value }));
  const memberWorkload = members.map((m) => ({
    name: m.name,
    value: memberCounts[m.id] || 0,
  }));

  return { statusDistribution, priorityDistribution, memberWorkload };
}

export function getHealthSceneData(tasks: Task[]): HealthSceneData {
  const stats = getDashboardStats(tasks);
  const coreScale = 0.8 + stats.healthScore / 100;
  const motionIntensity = 0.2 + stats.riskTasks * 0.15 + stats.urgentTasks * 0.08;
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
    nodeCount,
  };
}
