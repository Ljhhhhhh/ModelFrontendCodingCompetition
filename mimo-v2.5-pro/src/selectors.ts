import type {
  Task,
  Filters,
  SortKey,
  AppState,
  HealthSceneData,
  TaskStatus,
  Priority,
  RiskLevel,
} from "./types";
import { CURRENT_DATE } from "./data";

const PRIORITY_ORDER: Record<Priority, number> = {
  Low: 0,
  Medium: 1,
  High: 2,
  Urgent: 3,
};

const RISK_ORDER: Record<RiskLevel, number> = {
  Normal: 0,
  "At Risk": 1,
  Blocked: 2,
};

export function getFilteredTasks(tasks: Task[], filters: Filters): Task[] {
  return tasks.filter((task) => {
    if (filters.query) {
      const q = filters.query.toLowerCase();
      if (
        !task.title.toLowerCase().includes(q) &&
        !task.description.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    if (filters.status !== "all" && task.status !== filters.status) return false;
    if (filters.priority !== "all" && task.priority !== filters.priority) return false;
    if (filters.assigneeId !== "all" && task.assigneeId !== filters.assigneeId) return false;
    if (filters.riskLevel !== "all" && task.riskLevel !== filters.riskLevel) return false;
    if (filters.tag !== "all" && !task.tags.includes(filters.tag)) return false;
    return true;
  });
}

export function getSortedTasks(tasks: Task[], sortKey: SortKey): Task[] {
  const sorted = [...tasks];
  switch (sortKey) {
    case "dueDateAsc":
      sorted.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
      break;
    case "priorityDesc":
      sorted.sort((a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority]);
      break;
    case "progressDesc":
      sorted.sort((a, b) => b.progress - a.progress);
      break;
    case "riskDesc":
      sorted.sort((a, b) => RISK_ORDER[b.riskLevel] - RISK_ORDER[a.riskLevel]);
      break;
    case "createdDesc":
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      break;
  }
  return sorted;
}

export function getDashboardStats(tasks: Task[]) {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === "Done").length;
  const inProgressTasks = tasks.filter((t) => t.status === "In Progress").length;
  const urgentTasks = tasks.filter((t) => t.priority === "Urgent").length;
  const riskTasks = tasks.filter(
    (t) => t.riskLevel === "At Risk" || t.riskLevel === "Blocked"
  ).length;

  const averageProgress =
    totalTasks > 0
      ? Math.round(tasks.reduce((sum, t) => sum + t.progress, 0) / totalTasks)
      : 0;

  const currentDate = new Date(CURRENT_DATE);
  const dueSoonEnd = new Date(currentDate);
  dueSoonEnd.setDate(dueSoonEnd.getDate() + 7);

  const dueSoonTasks = tasks.filter((t) => {
    if (t.status === "Done") return false;
    const due = new Date(t.dueDate);
    return due >= currentDate && due <= dueSoonEnd;
  }).length;

  const healthScore = Math.max(
    0,
    Math.min(100, Math.round(averageProgress - riskTasks * 8 + doneTasks * 3))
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

export function getChartData(tasks: Task[]) {
  const statusDist: Record<TaskStatus, number> = {
    Backlog: 0,
    Todo: 0,
    "In Progress": 0,
    Review: 0,
    Done: 0,
  };
  const priorityDist: Record<Priority, number> = {
    Low: 0,
    Medium: 0,
    High: 0,
    Urgent: 0,
  };
  const memberLoad: Record<string, number> = {};

  for (const task of tasks) {
    statusDist[task.status]++;
    priorityDist[task.priority]++;
    memberLoad[task.assigneeId] = (memberLoad[task.assigneeId] || 0) + 1;
  }

  return { statusDist, priorityDist, memberLoad };
}

export function getHealthSceneData(tasks: Task[]): HealthSceneData {
  const stats = getDashboardStats(tasks);
  const { healthScore, riskTasks, doneTasks, totalTasks, urgentTasks, averageProgress } = stats;

  const coreScale = 0.8 + healthScore / 100;
  const motionIntensity = 0.2 + riskTasks * 0.15 + urgentTasks * 0.08;
  const nodeCount = Math.min(Math.max(totalTasks, 3), 24);

  return {
    healthScore,
    riskTasks,
    doneTasks,
    totalTasks,
    urgentTasks,
    averageProgress,
    coreScale,
    motionIntensity,
    nodeCount,
  };
}

export function buildWorkspacePayload(state: AppState) {
  return {
    version: 1 as const,
    tasks: state.tasks,
    logs: state.logs,
    theme: state.theme,
  };
}
