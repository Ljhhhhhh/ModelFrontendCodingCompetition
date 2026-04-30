import { Task, Filters, SortKey, HealthSceneData, PRIORITY_ORDER, RISK_ORDER } from "./types";
import { CURRENT_DATE } from "./data";

export function getFilteredTasks(tasks: Task[], filters: Filters): Task[] {
  return tasks.filter(task => {
    if (filters.query) {
      const q = filters.query.toLowerCase();
      if (!task.title.toLowerCase().includes(q) && !task.description.toLowerCase().includes(q)) {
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
      return sorted.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
    case "priorityDesc":
      return sorted.sort((a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority]);
    case "progressDesc":
      return sorted.sort((a, b) => b.progress - a.progress);
    case "riskDesc":
      return sorted.sort((a, b) => RISK_ORDER[b.riskLevel] - RISK_ORDER[a.riskLevel]);
    case "createdDesc":
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    default:
      return sorted;
  }
}

export function getDashboardStats(tasks: Task[]) {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === "Done").length;
  const inProgressTasks = tasks.filter(t => t.status === "In Progress").length;
  const urgentTasks = tasks.filter(t => t.priority === "Urgent").length;
  const riskTasks = tasks.filter(t => t.riskLevel === "At Risk" || t.riskLevel === "Blocked").length;
  const averageProgress = totalTasks > 0 ? Math.round(tasks.reduce((sum, t) => sum + t.progress, 0) / totalTasks) : 0;

  const currentDateObj = new Date(CURRENT_DATE);
  const dueSoonLimit = new Date(currentDateObj);
  dueSoonLimit.setDate(dueSoonLimit.getDate() + 7);

  const dueSoonTasks = tasks.filter(t => {
    if (t.status === "Done") return false;
    const dueDate = new Date(t.dueDate);
    return dueDate >= currentDateObj && dueDate <= dueSoonLimit;
  }).length;

  const healthScore = Math.max(0, Math.min(100, Math.round(averageProgress - riskTasks * 8 + doneTasks * 3)));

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

export function getChartData(tasks: Task[]) {
  const statusDistribution = [
    { name: "Backlog", value: tasks.filter(t => t.status === "Backlog").length },
    { name: "To Do", value: tasks.filter(t => t.status === "Todo").length },
    { name: "In Progress", value: tasks.filter(t => t.status === "In Progress").length },
    { name: "Review", value: tasks.filter(t => t.status === "Review").length },
    { name: "Done", value: tasks.filter(t => t.status === "Done").length }
  ];

  const priorityDistribution = [
    { name: "Low", value: tasks.filter(t => t.priority === "Low").length },
    { name: "Medium", value: tasks.filter(t => t.priority === "Medium").length },
    { name: "High", value: tasks.filter(t => t.priority === "High").length },
    { name: "Urgent", value: tasks.filter(t => t.priority === "Urgent").length }
  ];

  const memberWorkload = [
    { name: "Ada Chen", tasks: tasks.filter(t => t.assigneeId === "m1").length },
    { name: "Lin Xu", tasks: tasks.filter(t => t.assigneeId === "m2").length },
    { name: "Maya Rao", tasks: tasks.filter(t => t.assigneeId === "m3").length },
    { name: "Noah Kim", tasks: tasks.filter(t => t.assigneeId === "m4").length }
  ];

  return { statusDistribution, priorityDistribution, memberWorkload };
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
    nodeCount
  };
}

export function getAllTags(tasks: Task[]): string[] {
  const tagSet = new Set<string>();
  tasks.forEach(t => t.tags.forEach(tag => tagSet.add(tag)));
  return Array.from(tagSet).sort();
}