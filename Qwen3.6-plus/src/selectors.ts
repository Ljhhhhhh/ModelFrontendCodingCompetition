import { Task, Filters, SortKey, Priority, RiskLevel, HealthSceneData } from "./types";
import { CURRENT_DATE } from "./data";

const PRIORITY_ORDER: Record<Priority, number> = {
  Urgent: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

const RISK_ORDER: Record<RiskLevel, number> = {
  Blocked: 3,
  "At Risk": 2,
  Normal: 1,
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

    if (filters.status !== "all" && task.status !== filters.status) {
      return false;
    }

    if (filters.priority !== "all" && task.priority !== filters.priority) {
      return false;
    }

    if (filters.assigneeId !== "all" && task.assigneeId !== filters.assigneeId) {
      return false;
    }

    if (filters.riskLevel !== "all" && task.riskLevel !== filters.riskLevel) {
      return false;
    }

    if (filters.tag !== "all" && !task.tags.includes(filters.tag)) {
      return false;
    }

    return true;
  });
}

export function getSortedTasks(tasks: Task[], sortKey: SortKey): Task[] {
  const sorted = [...tasks];

  switch (sortKey) {
    case "dueDateAsc":
      sorted.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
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
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
  }

  return sorted;
}

export function getDashboardStats(tasks: Task[]) {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === "Done").length;
  const inProgressTasks = tasks.filter((t) => t.status === "In Progress").length;
  const urgentTasks = tasks.filter((t) => t.priority === "Urgent").length;
  const riskTasks = tasks.filter((t) => t.riskLevel === "At Risk" || t.riskLevel === "Blocked").length;
  const averageProgress =
    totalTasks > 0 ? Math.round(tasks.reduce((sum, t) => sum + t.progress, 0) / totalTasks) : 0;

  const currentDate = new Date(CURRENT_DATE);
  const dueSoonEnd = new Date(currentDate);
  dueSoonEnd.setDate(dueSoonEnd.getDate() + 7);

  const dueSoonTasks = tasks.filter((t) => {
    if (t.status === "Done") return false;
    const due = new Date(t.dueDate);
    return due >= currentDate && due <= dueSoonEnd;
  }).length;

  const healthScore = Math.min(
    100,
    Math.max(0, Math.round(averageProgress - riskTasks * 8 + doneTasks * 3))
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

export function getChartData(tasks: Task[], members: { id: string; name: string }[]) {
  const statusDistribution = [
    { name: "Backlog", value: tasks.filter((t) => t.status === "Backlog").length },
    { name: "Todo", value: tasks.filter((t) => t.status === "Todo").length },
    { name: "In Progress", value: tasks.filter((t) => t.status === "In Progress").length },
    { name: "Review", value: tasks.filter((t) => t.status === "Review").length },
    { name: "Done", value: tasks.filter((t) => t.status === "Done").length },
  ];

  const priorityDistribution = [
    { name: "Low", value: tasks.filter((t) => t.priority === "Low").length },
    { name: "Medium", value: tasks.filter((t) => t.priority === "Medium").length },
    { name: "High", value: tasks.filter((t) => t.priority === "High").length },
    { name: "Urgent", value: tasks.filter((t) => t.priority === "Urgent").length },
  ];

  const memberWorkload = members.map((m) => ({
    name: m.name,
    tasks: tasks.filter((t) => t.assigneeId === m.id).length,
  }));

  return { statusDistribution, priorityDistribution, memberWorkload };
}

export function getHealthSceneData(tasks: Task[]): HealthSceneData {
  const stats = getDashboardStats(tasks);

  const healthScore = stats.healthScore;
  const riskTasks = stats.riskTasks;
  const doneTasks = stats.doneTasks;
  const totalTasks = stats.totalTasks;
  const urgentTasks = stats.urgentTasks;
  const averageProgress = stats.averageProgress;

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
