import { Task, Filters, SortKey, HealthSceneData } from "./types";
import { CURRENT_DATE } from "./data";

export function getFilteredTasks(tasks: Task[], filters: Filters): Task[] {
  return tasks.filter(task => {
    if (filters.query && !task.title.toLowerCase().includes(filters.query.toLowerCase()) && !task.description.toLowerCase().includes(filters.query.toLowerCase())) {
      return false;
    }
    if (filters.status !== "all" && task.status !== filters.status) return false;
    if (filters.priority !== "all" && task.priority !== filters.priority) return false;
    if (filters.assigneeId !== "all" && task.assigneeId !== filters.assigneeId) return false;
    if (filters.riskLevel !== "all" && task.riskLevel !== filters.riskLevel) return false;
    if (filters.tag !== "all" && !task.tags.includes(filters.tag)) return false;
    return true;
  });
}

const priorityOrder = { "Urgent": 4, "High": 3, "Medium": 2, "Low": 1 };
const riskOrder = { "Blocked": 3, "At Risk": 2, "Normal": 1 };

export function getSortedTasks(tasks: Task[], sortKey: SortKey): Task[] {
  return [...tasks].sort((a, b) => {
    switch (sortKey) {
      case "dueDateAsc":
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      case "priorityDesc":
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      case "progressDesc":
        return b.progress - a.progress;
      case "riskDesc":
        return riskOrder[b.riskLevel] - riskOrder[a.riskLevel];
      case "createdDesc":
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      default:
        return 0;
    }
  });
}

export function getDashboardStats(tasks: Task[]) {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === "Done").length;
  const inProgressTasks = tasks.filter(t => t.status === "In Progress").length;
  const urgentTasks = tasks.filter(t => t.priority === "Urgent").length;
  const riskTasks = tasks.filter(t => t.riskLevel === "At Risk" || t.riskLevel === "Blocked").length;
  
  const avgProgress = totalTasks > 0 ? tasks.reduce((sum, t) => sum + t.progress, 0) / totalTasks : 0;
  const averageProgress = Math.round(avgProgress);

  const currentDateMs = new Date(CURRENT_DATE).getTime();
  const sevenDaysLaterMs = currentDateMs + 7 * 24 * 60 * 60 * 1000;

  const dueSoonTasks = tasks.filter(t => {
    if (t.status === "Done") return false;
    const dueMs = new Date(t.dueDate).getTime();
    return dueMs >= currentDateMs && dueMs <= sevenDaysLaterMs;
  }).length;

  let healthScoreRaw = averageProgress - riskTasks * 8 + doneTasks * 3;
  const healthScore = Math.max(0, Math.min(100, Math.round(healthScoreRaw)));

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

export function getChartData(tasks: Task[], members: any[]) {
  const statusData = [
    { name: "Backlog", value: tasks.filter(t => t.status === "Backlog").length },
    { name: "Todo", value: tasks.filter(t => t.status === "Todo").length },
    { name: "In Progress", value: tasks.filter(t => t.status === "In Progress").length },
    { name: "Review", value: tasks.filter(t => t.status === "Review").length },
    { name: "Done", value: tasks.filter(t => t.status === "Done").length },
  ];

  const priorityData = [
    { name: "Urgent", value: tasks.filter(t => t.priority === "Urgent").length },
    { name: "High", value: tasks.filter(t => t.priority === "High").length },
    { name: "Medium", value: tasks.filter(t => t.priority === "Medium").length },
    { name: "Low", value: tasks.filter(t => t.priority === "Low").length },
  ];

  const workloadData = members.map(m => ({
    name: m.name,
    tasks: tasks.filter(t => t.assigneeId === m.id).length
  }));

  return { statusData, priorityData, workloadData };
}

export function getHealthSceneData(stats: ReturnType<typeof getDashboardStats>): HealthSceneData {
  return {
    healthScore: stats.healthScore,
    riskTasks: stats.riskTasks,
    doneTasks: stats.doneTasks,
    totalTasks: stats.totalTasks,
    urgentTasks: stats.urgentTasks,
    averageProgress: stats.averageProgress,
    coreScale: 0.8 + stats.healthScore / 100,
    motionIntensity: 0.2 + stats.riskTasks * 0.15 + stats.urgentTasks * 0.08,
    nodeCount: Math.min(Math.max(stats.totalTasks, 3), 24)
  };
}
