import type { Task, Filters, SortKey, HealthSceneData, Member } from './types';
import { CURRENT_DATE } from './data';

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
    if (filters.status !== 'all' && task.status !== filters.status) {
      return false;
    }
    if (filters.priority !== 'all' && task.priority !== filters.priority) {
      return false;
    }
    if (filters.assigneeId !== 'all' && task.assigneeId !== filters.assigneeId) {
      return false;
    }
    if (filters.riskLevel !== 'all' && task.riskLevel !== filters.riskLevel) {
      return false;
    }
    if (filters.tag !== 'all') {
      if (!task.tags.includes(filters.tag)) {
        return false;
      }
    }
    return true;
  });
}

const PRIORITY_ORDER: Record<string, number> = {
  Urgent: 4,
  High: 3,
  Medium: 2,
  Low: 1,
};

const RISK_ORDER: Record<string, number> = {
  Blocked: 3,
  'At Risk': 2,
  Normal: 1,
};

export function getSortedTasks(tasks: Task[], sortKey: SortKey): Task[] {
  const sorted = [...tasks];
  switch (sortKey) {
    case 'dueDateAsc':
      sorted.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
      break;
    case 'priorityDesc':
      sorted.sort(
        (a, b) => (PRIORITY_ORDER[b.priority] || 0) - (PRIORITY_ORDER[a.priority] || 0)
      );
      break;
    case 'progressDesc':
      sorted.sort((a, b) => b.progress - a.progress);
      break;
    case 'riskDesc':
      sorted.sort(
        (a, b) => (RISK_ORDER[b.riskLevel] || 0) - (RISK_ORDER[a.riskLevel] || 0)
      );
      break;
    case 'createdDesc':
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
  }
  return sorted;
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

export function getDashboardStats(tasks: Task[]): DashboardStats {
  const totalTasks = tasks.length;
  const doneTasks = tasks.filter((t) => t.status === 'Done').length;
  const inProgressTasks = tasks.filter((t) => t.status === 'In Progress').length;
  const urgentTasks = tasks.filter((t) => t.priority === 'Urgent').length;
  const riskTasks = tasks.filter((t) => t.riskLevel === 'At Risk' || t.riskLevel === 'Blocked').length;

  const averageProgress =
    totalTasks > 0
      ? Math.round(tasks.reduce((sum, t) => sum + t.progress, 0) / totalTasks)
      : 0;

  const current = new Date(CURRENT_DATE);
  const weekLater = new Date(CURRENT_DATE);
  weekLater.setDate(weekLater.getDate() + 7);

  const dueSoonTasks = tasks.filter((t) => {
    if (t.status === 'Done') return false;
    const due = new Date(t.dueDate);
    return due >= current && due <= weekLater;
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

export type ChartData = {
  statusDistribution: { status: string; count: number }[];
  priorityDistribution: { priority: string; count: number }[];
  memberWorkload: { member: string; count: number }[];
};

export function getChartData(tasks: Task[], members: Member[]): ChartData {
  const statusCounts: Record<string, number> = {};
  for (const s of ['Backlog', 'Todo', 'In Progress', 'Review', 'Done']) {
    statusCounts[s] = 0;
  }
  for (const t of tasks) {
    statusCounts[t.status] = (statusCounts[t.status] || 0) + 1;
  }

  const priorityCounts: Record<string, number> = {};
  for (const p of ['Low', 'Medium', 'High', 'Urgent']) {
    priorityCounts[p] = 0;
  }
  for (const t of tasks) {
    priorityCounts[t.priority] = (priorityCounts[t.priority] || 0) + 1;
  }

  const memberCounts: Record<string, number> = {};
  for (const m of members) {
    memberCounts[m.name] = 0;
  }
  for (const t of tasks) {
    const member = members.find((m) => m.id === t.assigneeId);
    if (member) {
      memberCounts[member.name] = (memberCounts[member.name] || 0) + 1;
    }
  }

  return {
    statusDistribution: Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count,
    })),
    priorityDistribution: Object.entries(priorityCounts).map(([priority, count]) => ({
      priority,
      count,
    })),
    memberWorkload: Object.entries(memberCounts).map(([member, count]) => ({
      member,
      count,
    })),
  };
}

export function getHealthSceneData(tasks: Task[]): HealthSceneData {
  const stats = getDashboardStats(tasks);
  const coreScale = 0.8 + stats.healthScore / 100;
  const motionIntensity = 0.2 + stats.riskTasks * 0.15 + stats.urgentTasks * 0.08;
  const nodeCount = Math.max(3, Math.min(stats.totalTasks, 24));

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

export function getAllTags(tasks: Task[]): string[] {
  const tagSet = new Set<string>();
  for (const t of tasks) {
    for (const tag of t.tags) {
      tagSet.add(tag);
    }
  }
  return Array.from(tagSet).sort();
}