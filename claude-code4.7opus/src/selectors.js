import { CURRENT_DATE } from "./data";
const PRIORITY_ORDER = {
    Urgent: 4,
    High: 3,
    Medium: 2,
    Low: 1
};
const RISK_ORDER = {
    Blocked: 3,
    "At Risk": 2,
    Normal: 1
};
export function getFilteredTasks(tasks, filters) {
    const q = filters.query.trim().toLowerCase();
    return tasks.filter((task) => {
        if (q.length > 0) {
            const haystack = `${task.title} ${task.description}`.toLowerCase();
            if (!haystack.includes(q))
                return false;
        }
        if (filters.status !== "all" && task.status !== filters.status)
            return false;
        if (filters.priority !== "all" && task.priority !== filters.priority)
            return false;
        if (filters.assigneeId !== "all" &&
            task.assigneeId !== filters.assigneeId)
            return false;
        if (filters.riskLevel !== "all" && task.riskLevel !== filters.riskLevel)
            return false;
        if (filters.tag !== "all" && !task.tags.includes(filters.tag))
            return false;
        return true;
    });
}
export function getSortedTasks(tasks, sortKey) {
    const arr = [...tasks];
    switch (sortKey) {
        case "dueDateAsc":
            arr.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
            break;
        case "priorityDesc":
            arr.sort((a, b) => PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority]);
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
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}
function addDaysISO(dateStr, days) {
    const d = new Date(`${dateStr}T00:00:00.000Z`);
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}
export function getDashboardStats(tasks) {
    const totalTasks = tasks.length;
    const doneTasks = tasks.filter((t) => t.status === "Done").length;
    const inProgressTasks = tasks.filter((t) => t.status === "In Progress").length;
    const urgentTasks = tasks.filter((t) => t.priority === "Urgent").length;
    const riskTasks = tasks.filter((t) => t.riskLevel === "At Risk" || t.riskLevel === "Blocked").length;
    const averageProgress = totalTasks === 0
        ? 0
        : Math.round(tasks.reduce((sum, task) => sum + task.progress, 0) / totalTasks);
    const start = CURRENT_DATE;
    const end = addDaysISO(CURRENT_DATE, 7);
    const dueSoonTasks = tasks.filter((t) => t.status !== "Done" && t.dueDate >= start && t.dueDate <= end).length;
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
const STATUS_LIST = [
    "Backlog",
    "Todo",
    "In Progress",
    "Review",
    "Done"
];
const PRIORITY_LIST = ["Low", "Medium", "High", "Urgent"];
export function getChartData(tasks, members) {
    const byStatus = STATUS_LIST.map((status) => ({
        name: status,
        value: tasks.filter((t) => t.status === status).length
    }));
    const byPriority = PRIORITY_LIST.map((priority) => ({
        name: priority,
        value: tasks.filter((t) => t.priority === priority).length
    }));
    const byMember = members.map((m) => ({
        name: m.name,
        value: tasks.filter((t) => t.assigneeId === m.id).length
    }));
    return { byStatus, byPriority, byMember };
}
export function getHealthSceneData(stats) {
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
        nodeCount
    };
}
