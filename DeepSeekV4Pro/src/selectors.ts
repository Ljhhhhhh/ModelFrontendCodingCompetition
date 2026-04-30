import type {
  Task,
  Filters,
  SortKey,
  HealthSceneData,
} from "./types";
import { CURRENT_DATE } from "./data";

export function getFilteredTasks(tasks: Task[], filters: Filters): Task[] {
  return tasks.filter((task) => {
    const query = filters.query.toLowerCase().trim();
    if (query) {
      const inTitle = task.title.toLowerCase().includes(query);
      const inDesc = task.description.toLowerCase().includes(query);
      if (!inTitle && !inDesc) return false;
    }
    if (filters.status !== "all" && task.status !== filters.status) return false;
    if (filters.priority !== "all" && task.priority !== filters.priority)
      return false;
    if (filters.assigneeId !== "all" && task.assigneeId !== filters.assigneeId)
      return false;
    if (filters.riskLevel !== "all" && task.riskLevel !== filters.riskLevel)
      return false;
    if (filters.tag !== "all" && !task.tags.includes(filters.tag)) return false;
    return true;
  });
}

const PRIORITY_ORDER: Record<string, number> = {
  Urgent: 0,
  High: 1,
  Medium: 2,
  Low: 3,
};

const RISK_ORDER: Record<string, number> = {
  Blocked: 0,
  "At Risk": 1,
  Normal: 2,
};

export function getSortedTasks(tasks: Task[], sortKey: SortKey): Task[] {
  const sorted = [...tasks];
  switch (sortKey) {
    case "dueDateAsc":
      sorted.sort(
        (a, b) =>
          new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      );
      break;
    case "priorityDesc":
      sorted.sort(
        (a, b) =>
          (PRIORITY_ORDER[a.priority] ?? 99) -
          (PRIORITY_ORDER[b.priority] ?? 99)
      );
      break;
    case "progressDesc":
      sorted.sort((a, b) => b.progress - a.progress);
      break;
    case "riskDesc":
      sorted.sort(
        (a, b) =>
          (RISK_ORDER[a.riskLevel] ?? 99) - (RISK_ORDER[b.riskLevel] ?? 99)
      );
      break;
    case "createdDesc":
      sorted.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
  }
  return sorted;
}

export type DashboardStats = ReturnType<typeof getDashboardStats>;

export function getDashboardStats(tasks: Task[]) {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === "Done").length;
  const inProgressTasks = tasks.filter(
    (t) => t.status === "In Progress"
  ).length;
  const urgentTasks = tasks.filter((t) => t.priority === "Urgent").length;
  const riskTasks = tasks.filter(
    (t) => t.riskLevel === "At Risk" || t.riskLevel === "Blocked"
  ).length;
  const averageProgress =
    totalTasks > 0
      ? Math.round(
          tasks.reduce((sum, t) => sum + t.progress, 0) / totalTasks
        )
      : 0;

  const currentDate = new Date(CURRENT_DATE);
  const sevenDaysLater = new Date(CURRENT_DATE);
  sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);

  const dueSoonTasks = tasks.filter((t) => {
    if (t.status === "Done") return false;
    const due = new Date(t.dueDate);
    return due >= currentDate && due <= sevenDaysLater;
  }).length;

  const healthScore = Math.min(
    Math.max(
      Math.round(averageProgress - riskTasks * 8 + doneTasks * 3),
      0
    ),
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

export function getChartData(tasks: Task[]) {
  const statusCounts: Record<string, number> = {
    Backlog: 0,
    Todo: 0,
    "In Progress": 0,
    Review: 0,
    Done: 0,
  };
  const priorityCounts: Record<string, number> = {
    Low: 0,
    Medium: 0,
    High: 0,
    Urgent: 0,
  };
  const memberLoad: Record<string, { name: string; count: number }> = {};

  for (const task of tasks) {
    statusCounts[task.status] = (statusCounts[task.status] || 0) + 1;
    priorityCounts[task.priority] = (priorityCounts[task.priority] || 0) + 1;
    if (!memberLoad[task.assigneeId]) {
      memberLoad[task.assigneeId] = { name: task.assigneeId, count: 0 };
    }
    memberLoad[task.assigneeId].count++;
  }

  return {
    statusDistribution: Object.entries(statusCounts).map(([key, value]) => ({
      name: key,
      count: value,
    })),
    priorityDistribution: Object.entries(priorityCounts).map(([key, value]) => ({
      name: key,
      value,
    })),
    memberLoad: Object.values(memberLoad).map((v) => ({
      name: v.name,
      count: v.count,
    })),
  };
}

export function getHealthSceneData(
  tasks: Task[],
  stats: DashboardStats
): HealthSceneData {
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
    coreScale: Math.round(coreScale * 100) / 100,
    motionIntensity: Math.round(motionIntensity * 100) / 100,
    nodeCount,
  };
}
